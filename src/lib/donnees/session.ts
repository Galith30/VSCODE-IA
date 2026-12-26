import "server-only";

import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { ENTETE_ADRESSE, adresseConnexion } from "@/lib/adresses";
import { COOKIE_ACTIVITE, lireActivite } from "@/lib/comptes/activite";
import { choisirPrenom, type Profil } from "@/lib/comptes/profil";
import { createClient } from "@/lib/supabase/server";
import { estUnePanne, nomsCookiesDeSession } from "@/lib/supabase/session";

type EtatProfil =
  | { etat: "connecte"; profil: Profil }
  | { etat: "absente" | "expiree" | "panne" };

/**
 * Demande à Supabase si la session existe encore, puis lit le profil.
 * `cache` évite de refaire la demande pour le menu et la page d'une même visite.
 */
export const lireProfil = cache(async (): Promise<EtatProfil> => {
  // Rien de ce qui suit n'est préparé ou gardé d'avance par Next.js (AD-14).
  await connection();

  const magasin = await cookies();
  const avaitUneSession = nomsCookiesDeSession(magasin.getAll()).length > 0;
  // Le portier l'a déjà vérifié ; il n'est pas la seule protection.
  const activite = lireActivite(magasin.get(COOKIE_ACTIVITE)?.value);
  if (avaitUneSession && activite?.etat !== "active") {
    return { etat: "expiree" };
  }
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();
  if (!data.user) {
    if (!avaitUneSession) return { etat: "absente" };
    return { etat: error && estUnePanne(error) ? "panne" : "expiree" };
  }

  const { data: profil } = await supabase
    .from("profils")
    .select("id, nom, role")
    .eq("id", data.user.id)
    .maybeSingle<Omit<Profil, "prenom">>();

  if (!profil) return { etat: "panne" };
  const prenom = choisirPrenom(data.user.user_metadata.prenom, profil.nom);
  return { etat: "connecte", profil: { ...profil, prenom } };
});

/**
 * À appeler dans chaque page et chaque action protégée. Un visiteur part vers
 * la connexion ; une panne affiche l'écran d'erreur, avec « Réessayer ».
 */
export async function exigerProfil(): Promise<Profil> {
  const resultat = await lireProfil();
  if (resultat.etat === "connecte") return resultat.profil;
  if (resultat.etat === "panne") throw new Error("ERREUR_INTERNE");

  redirect(
    adresseConnexion({
      message: resultat.etat === "expiree" ? "session-expiree" : undefined,
      retour: (await headers()).get(ENTETE_ADRESSE),
    }),
  );
}

/** Pour toute autre personne, la page est introuvable, sans dire qu'elle existe. */
export async function exigerAdministrateur(): Promise<Profil> {
  const profil = await exigerProfil();
  if (profil.role !== "administrateur") notFound();
  return profil;
}
