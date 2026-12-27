import { z } from "zod";

import { BIBLIOTHEQUE } from "@/lib/adresses";

/** Les documents montrés d'abord, puis ajoutés par « Afficher plus ». */
export const PAS = 20;
/** La base n'en donne jamais davantage en une fois. */
export const NOMBRE_MAX = 1000;

export type Filtres = {
  categorie: string | null;
  lesMiens: boolean;
  nombre: number;
};

/** Les filtres sont dans l'adresse de la page : une valeur étrange est ignorée. */
export function lireFiltres(
  parametres: Record<string, string | string[] | undefined>,
): Filtres {
  const nombre = Number(parametres.nombre);
  return {
    categorie: z.uuid().safeParse(parametres.categorie).data ?? null,
    lesMiens: parametres.mes === "oui",
    nombre: Number.isInteger(nombre)
      ? Math.min(NOMBRE_MAX, Math.max(PAS, nombre))
      : PAS,
  };
}

export function adresseBibliotheque(filtres: Partial<Filtres>): string {
  const parametres = new URLSearchParams();
  if (filtres.categorie) parametres.set("categorie", filtres.categorie);
  if (filtres.lesMiens) parametres.set("mes", "oui");
  if (filtres.nombre && filtres.nombre > PAS) {
    parametres.set("nombre", String(filtres.nombre));
  }
  const suite = parametres.toString();
  return suite ? `${BIBLIOTHEQUE}?${suite}` : BIBLIOTHEQUE;
}
