"use server";

import { nettoyerRecherche } from "@/lib/documents/filtres";
import { chercherDossiers, type ReponseRecherche } from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";

/**
 * Chercher dans ses dossiers. Une action, et non l'adresse de la page : le nom d'un
 * client y resterait, même une fois l'espace verrouillé.
 */
export async function chercher(recherche: string): Promise<ReponseRecherche> {
  const { etat } = await lireProfil();
  if (etat === "panne") return { etat: "panne" };
  if (etat !== "connecte") return { etat: "session_expiree" };
  const resultats = await chercherDossiers(nettoyerRecherche(recherche));
  if (!resultats) return { etat: "panne" };
  if (resultats === "VERROUILLE") return { etat: "verrouille" };
  const { total, documents, mode } = resultats;
  return { etat: "trouve", total, documents, mode };
}
