import { z } from "zod";

// Ces règles servent deux fois : dans le navigateur, pour répondre tout de
// suite, et sur le serveur. La base les vérifie encore (migration 0006).

export const LONGUEUR_MAX_TITRE = 150;
export const LONGUEUR_MAX_TEXTE = 500_000;
export const LONGUEUR_MAX_MOT_CLE = 30;
export const NOMBRE_MAX_MOTS_CLES = 5;

export const MESSAGE_CATEGORIE = "Choisissez une catégorie.";
export const MESSAGE_TROP_LONG =
  "Ce document est trop long. Découpez-le en plusieurs documents.";
const MESSAGE_MOT_CLE_LONG = `Un mot-clé doit contenir ${LONGUEUR_MAX_MOT_CLE} caractères au maximum.`;
const MESSAGE_TROP_DE_MOTS_CLES = `Vous avez déjà ${NOMBRE_MAX_MOTS_CLES} mots-clés, le maximum. Retirez-en un pour en ajouter un autre.`;

const nettoyer = (texte: string) => texte.trim().replace(/\s+/g, " ");
/** La base ne sait pas garder le caractère « nul », invisible. */
export const nettoyerTexte = (texte: string) =>
  texte.replaceAll("\0", "").replace(/\r\n?/g, "\n");

/** Le titre proposé pour un fichier : son nom, sans la fin « .pdf » ou « .txt ». */
export const titreDuFichier = (nom: string) =>
  nettoyer(nom.replace(/\.[^.]*$/, "").normalize("NFC"))
    .slice(0, LONGUEUR_MAX_TITRE)
    // La coupe peut laisser la moitié d'un émoji, que la base refuse.
    .replace(/[\uD800-\uDBFF]$/, "");

const schemaDocument = z.object({
  titre: z
    .string()
    .transform(nettoyer)
    .pipe(
      z
        .string()
        .min(1, "Indiquez un titre.")
        .max(
          LONGUEUR_MAX_TITRE,
          `Le titre doit contenir ${LONGUEUR_MAX_TITRE} caractères au maximum.`,
        ),
    ),
  texte: z
    .string()
    .transform(nettoyerTexte)
    .pipe(
      z
        .string()
        .regex(/\S/, "Le texte est vide. Collez le contenu à ajouter.")
        .max(LONGUEUR_MAX_TEXTE, MESSAGE_TROP_LONG),
    ),
  categorie: z.uuid(MESSAGE_CATEGORIE),
  motsCles: z
    .array(
      z
        .string()
        .transform(nettoyer)
        .pipe(z.string().min(1).max(LONGUEUR_MAX_MOT_CLE, MESSAGE_MOT_CLE_LONG)),
    )
    .max(NOMBRE_MAX_MOTS_CLES, MESSAGE_TROP_DE_MOTS_CLES),
});

/** Un dossier personnel n'a pas de catégorie à choisir : la base la remplit (INV-31). */
const schemaPersonnel = schemaDocument
  .omit({ categorie: true })
  .extend({ visibilite: z.literal("personnel") });

type Partagee = z.infer<typeof schemaDocument> & { visibilite?: undefined };
type Personnelle = z.infer<typeof schemaPersonnel> & { categorie?: undefined };
export type SaisieDocument = Partagee | Personnelle;
/** Sans `texte`, le contenu ne change pas : c'est le cas d'un fichier non remplacé. */
export type SaisieModification =
  | (Omit<Partagee, "texte"> & { texte?: string })
  | (Omit<Personnelle, "texte"> & { texte?: string });
/** `fichier` remplace `texte` quand on importe un fichier. */
export type ChampDocument =
  | keyof z.infer<typeof schemaDocument>
  | "fichier"
  | "visibilite";
export type ErreursDocument = Partial<Record<ChampDocument, string>>;

/** Ce que répond le serveur à un ajout ou à une modification. */
export type ReponseEnvoi =
  | { etat: "ajoute"; id: string }
  | { etat: "modifie" }
  | { etat: "refuse"; erreurs: ErreursDocument }
  | { etat: "introuvable" | "verrouille" | "session_expiree" | "panne" };

export type Validation<Saisie> =
  | { ok: true; donnees: Saisie }
  | { ok: false; erreurs: ErreursDocument };

export type Visibilite = "partage" | "personnel";

/**
 * La visibilité demandée par l'adresse de l'ajout. `null` si elle ne le dit pas
 * clairement : rien n'est alors coché, et surtout pas « Partagé ».
 */
export const lireVisibilite = (valeur: unknown): Visibilite | null =>
  valeur === "partage" || valeur === "personnel" ? valeur : null;

const estPersonnelle = (saisie: object) =>
  "visibilite" in saisie && saisie.visibilite === "personnel";

export const validerDocument = (saisie: object): Validation<SaisieDocument> =>
  estPersonnelle(saisie)
    ? valider(schemaPersonnel, saisie)
    : valider(schemaDocument, saisie);
export const validerModification = (
  saisie: object,
): Validation<SaisieModification> =>
  estPersonnelle(saisie)
    ? valider(schemaPersonnel.partial({ texte: true }), saisie)
    : valider(schemaDocument.partial({ texte: true }), saisie);

function valider<Saisie>(
  schema: z.ZodType<Saisie>,
  saisie: unknown,
): Validation<Saisie> {
  const resultat = schema.safeParse(saisie);
  if (resultat.success) return { ok: true, donnees: resultat.data };

  const erreurs: ErreursDocument = {};
  for (const probleme of resultat.error.issues) {
    const champ = probleme.path[0] as ChampDocument;
    erreurs[champ] ??= probleme.message;
  }
  return { ok: false, erreurs };
}

/** Ajoute le mot tapé à la liste. Une case vide ou un mot déjà présent ne change rien. */
export function ajouterMotCle(
  mots: string[],
  saisie: string,
): { mots: string[]; erreur?: undefined } | { mots?: undefined; erreur: string } {
  const mot = nettoyer(saisie);
  const enMinuscules = mot.toLocaleLowerCase("fr");
  if (
    !mot ||
    mots.some((present) => present.toLocaleLowerCase("fr") === enMinuscules)
  ) {
    return { mots };
  }
  if (mot.length > LONGUEUR_MAX_MOT_CLE) return { erreur: MESSAGE_MOT_CLE_LONG };
  if (mots.length >= NOMBRE_MAX_MOTS_CLES) {
    return { erreur: MESSAGE_TROP_DE_MOTS_CLES };
  }
  return { mots: [...mots, mot] };
}
