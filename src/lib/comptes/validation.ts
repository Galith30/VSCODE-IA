import { z } from "zod";

import { erreurMotDePasse } from "./mot-de-passe";

// Ces règles servent deux fois : dans le navigateur, pour répondre tout de
// suite, et sur le serveur, qui est le seul à faire foi.

/** Le prénom, un espace et le nom tiennent ainsi dans les 100 caractères de la base. */
const LONGUEUR_MAX_NOM = 45;

export const MESSAGE_MOT_DE_PASSE_REFUSE =
  "Ce mot de passe n'est pas accepté. Vérifiez les règles ci-dessous.";
export const MESSAGE_EMAIL_INVALIDE = "Cette adresse e-mail n'est pas valide.";
export const MESSAGE_EMAIL_DEJA_UTILISE =
  "Cette adresse e-mail a déjà un compte.";

/** `champ` : « nom » ou « prénom ». */
const texteCourt = (champ: string) =>
  z
    .string()
    .transform((texte) => texte.trim().replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(1, `Indiquez votre ${champ}.`)
        .max(
          LONGUEUR_MAX_NOM,
          `Le ${champ} doit contenir ${LONGUEUR_MAX_NOM} caractères au maximum.`,
        ),
    );

const email = z.string().trim().pipe(z.email(MESSAGE_EMAIL_INVALIDE));

const schemaInscription = z.object({
  nom: texteCourt("nom"),
  prenom: texteCourt("prénom"),
  email,
  motDePasse: z.string().superRefine((valeur, contexte) => {
    const message = erreurMotDePasse(valeur);
    if (message) contexte.addIssue({ code: "custom", message });
  }),
});

const schemaConnexion = z.object({
  email,
  motDePasse: z.string().min(1, "Saisissez votre mot de passe."),
});

export type ErreursChamps<Champ extends string> = Partial<Record<Champ, string>>;
export type ChampInscription = keyof z.infer<typeof schemaInscription>;
export type ChampConnexion = keyof z.infer<typeof schemaConnexion>;

type Resultat<Donnees> =
  | { ok: true; donnees: Donnees }
  | { ok: false; erreurs: ErreursChamps<Extract<keyof Donnees, string>> };

function valider<Donnees>(
  schema: z.ZodType<Donnees>,
  formulaire: FormData,
  champs: Extract<keyof Donnees, string>[],
): Resultat<Donnees> {
  const saisie = Object.fromEntries(
    champs.map((champ) => {
      const valeur = formulaire.get(champ);
      return [champ, typeof valeur === "string" ? valeur : ""];
    }),
  );

  const resultat = schema.safeParse(saisie);
  if (resultat.success) return { ok: true, donnees: resultat.data };

  const erreurs: ErreursChamps<Extract<keyof Donnees, string>> = {};
  for (const probleme of resultat.error.issues) {
    const champ = probleme.path[0] as Extract<keyof Donnees, string>;
    erreurs[champ] ??= probleme.message;
  }
  return { ok: false, erreurs };
}

export function validerInscription(formulaire: FormData) {
  return valider(schemaInscription, formulaire, [
    "nom",
    "prenom",
    "email",
    "motDePasse",
  ]);
}

export function validerConnexion(formulaire: FormData) {
  return valider(schemaConnexion, formulaire, ["email", "motDePasse"]);
}
