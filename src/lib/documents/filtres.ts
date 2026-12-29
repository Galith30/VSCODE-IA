import { z } from "zod";

import { BIBLIOTHEQUE } from "@/lib/adresses";

/** Les documents montrés d'abord, puis ajoutés par « Afficher plus ». */
export const PAS = 20;
/** La base n'en donne jamais davantage en une fois. */
export const NOMBRE_MAX = 1000;

export const LONGUEUR_MAX_RECHERCHE = 200;

export type Filtres = {
  /** Les mots cherchés ; vide, toute la liste. */
  recherche: string;
  categorie: string | null;
  lesMiens: boolean;
  nombre: number;
};

/** Vide si ce n'est pas du texte. La base ne sait pas lire le caractère « nul ». */
export const nettoyerRecherche = (valeur: unknown): string =>
  typeof valeur === "string"
    ? valeur
        .replaceAll("\0", "")
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, LONGUEUR_MAX_RECHERCHE)
        .toWellFormed()
    : "";

/** Les filtres sont dans l'adresse de la page : une valeur étrange est ignorée. */
export function lireFiltres(
  parametres: Record<string, string | string[] | undefined>,
): Filtres {
  const nombre = Number(parametres.nombre);
  return {
    recherche: nettoyerRecherche(parametres.q),
    categorie: z.uuid().safeParse(parametres.categorie).data ?? null,
    lesMiens: parametres.mes === "oui",
    nombre: Number.isInteger(nombre)
      ? Math.min(NOMBRE_MAX, Math.max(PAS, nombre))
      : PAS,
  };
}

/** L'administration montre la même liste, avec les mêmes filtres. */
export function adresseBibliotheque(
  filtres: Partial<Filtres>,
  page: string = BIBLIOTHEQUE,
): string {
  const parametres = new URLSearchParams();
  if (filtres.recherche) parametres.set("q", filtres.recherche);
  if (filtres.categorie) parametres.set("categorie", filtres.categorie);
  if (filtres.lesMiens) parametres.set("mes", "oui");
  if (filtres.nombre && filtres.nombre > PAS) {
    parametres.set("nombre", String(filtres.nombre));
  }
  const suite = parametres.toString();
  return suite ? `${page}?${suite}` : page;
}
