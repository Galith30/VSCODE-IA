import { z } from "zod";

/** La base vérifie aussi cette limite (migration 0006). */
export const LONGUEUR_MAX_CATEGORIE = 50;

const schemaNom = z
  .string()
  .transform((nom) => nom.replaceAll("\0", "").trim().replace(/\s+/g, " "))
  .pipe(
    z
      .string()
      .min(1, "Indiquez un nom.")
      .max(
        LONGUEUR_MAX_CATEGORIE,
        `Le nom doit contenir ${LONGUEUR_MAX_CATEGORIE} caractères au maximum.`,
      ),
  );

/** Sert deux fois : dans le navigateur, puis sur le serveur. */
export function validerNomCategorie(
  saisie: unknown,
): { nom: string; erreur?: undefined } | { nom?: undefined; erreur: string } {
  const lue = schemaNom.safeParse(saisie);
  return lue.success
    ? { nom: lue.data }
    : { erreur: lue.error.issues[0].message };
}
