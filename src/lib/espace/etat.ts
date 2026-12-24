import { z } from "zod";

/** Durée d'ouverture sans activité. C'est la base qui compte (INV-25). */
export const DUREE_OUVERTURE = 15 * 60;
/** L'avertissement s'affiche quand il reste une minute. */
export const DELAI_AVERTISSEMENT = 60;

/**
 * Ce que répond la base sur l'espace de la personne connectée. Les durées sont
 * des secondes restantes, et non une heure : l'horloge de l'appareil peut être
 * mal réglée.
 */
const schemaEtat = z.discriminatedUnion("etat", [
  z.object({ etat: z.literal("a_creer") }),
  z.object({ etat: z.literal("verrouille") }),
  z.object({ etat: z.literal("bloque"), secondes: z.number() }),
  z.object({ etat: z.literal("ouvert"), secondes: z.number() }),
]);
const schemaCodeFaux = z.object({
  etat: z.literal("code_faux"),
  essais_restants: z.number(),
});

export type EtatEspace = z.infer<typeof schemaEtat>;
type Panne = { etat: "panne" };

export type ReponseEtat = EtatEspace | Panne | { etat: "session_expiree" };
export type ReponseCode = ReponseEtat | z.infer<typeof schemaCodeFaux>;

/** Une réponse inattendue est une panne : elle n'ouvre jamais rien. */
export function lireReponseEtat(donnees: unknown): EtatEspace | Panne {
  const resultat = schemaEtat.safeParse(donnees);
  return resultat.success ? resultat.data : { etat: "panne" };
}

export function lireReponseCode(
  donnees: unknown,
): EtatEspace | Panne | z.infer<typeof schemaCodeFaux> {
  const resultat = schemaCodeFaux.safeParse(donnees);
  return resultat.success ? resultat.data : lireReponseEtat(donnees);
}

/** 899 secondes donne « 14:59 ». */
export function formaterRebours(secondes: number): string {
  const deuxChiffres = (nombre: number) => String(nombre).padStart(2, "0");
  return `${deuxChiffres(Math.floor(secondes / 60))}:${deuxChiffres(secondes % 60)}`;
}
