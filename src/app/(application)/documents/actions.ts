"use server";

import { z } from "zod";

import { supprimerDocument } from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";
import { relancerPreparation } from "@/lib/ia/preparer";

export type ReponseSuppression =
  | "supprime"
  | "introuvable"
  | "verrouille"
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
    case "VERROUILLE":
      return "verrouille";
    case "ERREUR_INTERNE":
      return "panne";
  }
}

export type ReponseRelance =
  | Awaited<ReturnType<typeof relancerPreparation>>
  | "session_expiree";

/** « Réessayer ». La base refuse à une personne qui ne peut pas modifier le document. */
export async function relancer(id: string): Promise<ReponseRelance> {
  const { etat } = await lireProfil();
  if (etat === "panne") return "panne";
  if (etat !== "connecte") return "session_expiree";
  if (!z.uuid().safeParse(id).success) return "introuvable";
  return relancerPreparation(id);
}
