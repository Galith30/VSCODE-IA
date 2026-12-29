"use server";

import { validerNomCategorie } from "@/lib/documents/categorie";
import { MESSAGE_CATEGORIE } from "@/lib/documents/saisie";
import {
  creerCategorie,
  renommerCategorie,
  supprimerCategorie,
} from "@/lib/donnees/categories";
import { changerCategorie } from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";

export type ReponseAdministration =
  | { etat: "fait" }
  | { etat: "refuse"; erreur: string }
  | { etat: "introuvable" | "session_expiree" | "panne" };

const RESULTATS = {
  FAIT: { etat: "fait" },
  MODIFIE: { etat: "fait" },
  INTROUVABLE: { etat: "introuvable" },
  ERREUR_INTERNE: { etat: "panne" },
  NOM_PRIS: { etat: "refuse", erreur: "Cette catégorie existe déjà." },
  OCCUPEE: {
    etat: "refuse",
    erreur:
      "Un document vient d'arriver dans cette catégorie. Déplacez-le d'abord.",
  },
  CATEGORIE_REFUSEE: { etat: "refuse", erreur: MESSAGE_CATEGORIE },
} satisfies Record<string, ReponseAdministration>;

/**
 * Une action peut être appelée sans passer par l'écran : le rôle est vérifié ici, puis
 * par la base. Pour toute autre personne, la réponse ne dit pas que l'action existe.
 */
async function administrer(
  action: () => Promise<keyof typeof RESULTATS>,
): Promise<ReponseAdministration> {
  const connexion = await lireProfil();
  if (connexion.etat === "panne") return { etat: "panne" };
  if (connexion.etat !== "connecte") return { etat: "session_expiree" };
  if (connexion.profil.role !== "administrateur") return { etat: "introuvable" };
  return RESULTATS[await action()];
}

export async function reclasser(id: string, categorie: string) {
  return administrer(() => changerCategorie(id, categorie));
}

/** Sans `id`, crée la catégorie. */
export async function nommerCategorie(
  id: string | null,
  saisie: string,
): Promise<ReponseAdministration> {
  const { nom, erreur } = validerNomCategorie(saisie);
  if (erreur !== undefined) return { etat: "refuse", erreur };
  return administrer(() =>
    id === null ? creerCategorie(nom) : renommerCategorie(id, nom),
  );
}

export async function retirerCategorie(id: string) {
  return administrer(() => supprimerCategorie(id));
}
