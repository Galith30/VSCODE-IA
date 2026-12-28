"use server";

import { supprimerDocument } from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";

export type ReponseSuppression =
  | "supprime"
  | "introuvable"
  | "session_expiree"
  | "panne";

/** La base refuse de supprimer le document d'une autre personne. */
export async function supprimer(id: string): Promise<ReponseSuppression> {
  const { etat } = await lireProfil();
  if (etat === "panne") return "panne";
  if (etat !== "connecte") return "session_expiree";
  switch (await supprimerDocument(id)) {
    case "SUPPRIME":
      return "supprime";
    case "INTROUVABLE":
      return "introuvable";
    case "ERREUR_INTERNE":
      return "panne";
  }
}
