import "server-only";

import { z } from "zod";

import { lireJeton } from "@/lib/comptes/lien";
import { creerReprise, lireReprise } from "@/lib/comptes/reprise";
import { melangerAuSecret } from "@/lib/espace/preuve";
import { creerClientSansSession } from "@/lib/supabase/sans-session";
import { estUnePanne } from "@/lib/supabase/session";

import { noterEchecBase, noterEchecCompte } from "./journal";

// AD-12 : Supabase crée le lien et l'e-mail part par Resend. Ici, on limite les
// demandes, puis on consomme le lien seulement quand la personne enregistre.

const schemaComptage = z.discriminatedUnion("autorisee", [
  z.object({ autorisee: z.literal(true) }),
  z.object({ autorisee: z.literal(false), secondes: z.number() }),
]);

type ReponseDemande =
  | { etat: "envoye" }
  | { etat: "trop_de_demandes"; secondes: number }
  | { etat: "panne" };

export async function demanderLien(email: string): Promise<ReponseDemande> {
  let adresse: string;
  try {
    adresse = melangerAuSecret(`mot-de-passe-oublie:${email.toLowerCase()}`);
  } catch (erreur) {
    // Un oubli de réglage : le message ne contient ni l'adresse, ni le secret.
    console.error((erreur as Error).message);
    return { etat: "panne" };
  }

  const supabase = creerClientSansSession();
  const { data, error } = await supabase.rpc("compter_demande_lien", {
    adresse,
  });
  if (error) {
    noterEchecBase("compter_demande_lien", error.code);
    return { etat: "panne" };
  }
  const comptage = schemaComptage.safeParse(data);
  if (!comptage.success) return { etat: "panne" };
  if (!comptage.data.autorisee) {
    return { etat: "trop_de_demandes", secondes: comptage.data.secondes };
  }

  const { error: refus } = await supabase.auth.resetPasswordForEmail(email);
  if (refus) {
    noterEchecCompte("l'envoi du lien", refus.code);
    // Supabase ne tente l'envoi que si le compte existe. Afficher un échec
    // d'envoi révélerait donc le compte : seule une coupure du réseau, qui
    // touche toutes les adresses, est annoncée.
    if (refus.name === "AuthRetryableFetchError") return { etat: "panne" };
  }
  return { etat: "envoye" };
}

type CodeChangement =
  | "LIEN_REFUSE"
  | "CHANGEMENT_INTERROMPU"
  | "TROP_DE_TENTATIVES"
  | "ERREUR_INTERNE";

/**
 * Consomme le lien, change le mot de passe, puis ferme toutes les sessions.
 *
 * Si le mot de passe est le même qu'avant, rien ne change : la réponse contient
 * une reprise, qui permet d'en essayer un autre sans redemander de lien.
 */
export async function changerMotDePasse(
  jeton: unknown,
  motDePasse: string,
  reprise: unknown,
): Promise<CodeChangement | { reprise: string } | null> {
  const lien = lireJeton(jeton);
  if (!lien) return "LIEN_REFUSE";

  const { auth } = creerClientSansSession();
  const dejaServi = typeof reprise === "string" && reprise !== "";
  const acces = dejaServi ? lireReprise(lien, reprise) : null;
  if (dejaServi && !acces) return "LIEN_REFUSE";

  // La reprise ne contient pas de quoi prolonger l'accès, d'où « aucun ».
  const { data, error } = acces
    ? await auth.setSession({ access_token: acces, refresh_token: "aucun" })
    : await auth.verifyOtp({ token_hash: lien, type: "recovery" });
  if (error?.status === 429) return "TROP_DE_TENTATIVES";
  if (error && estUnePanne(error)) return "ERREUR_INTERNE";
  if (error || !data.session) return "LIEN_REFUSE";

  // À partir d'ici, le lien a servi : un échec demande un nouveau lien.
  const { error: refus } = await auth.updateUser({ password: motDePasse });
  if (refus?.code === "same_password") {
    return { reprise: creerReprise(lien, data.session.access_token) };
  }
  if (refus) noterEchecCompte("le changement de mot de passe", refus.code);

  // Les ouvertures d'espace disparaissent avec les sessions (migration 0003).
  const { error: nonFermees } = await auth.signOut({ scope: "global" });
  if (nonFermees) {
    noterEchecCompte("la fermeture des sessions", nonFermees.code);
  }
  return refus ? "CHANGEMENT_INTERROMPU" : null;
}
