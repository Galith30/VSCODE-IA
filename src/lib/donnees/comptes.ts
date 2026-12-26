import "server-only";

import {
  isAuthError,
  isAuthSessionMissingError,
  type AuthError,
} from "@supabase/supabase-js";
import { cookies } from "next/headers";

import {
  COOKIE_ACTIVITE,
  OPTIONS_ACTIVITE,
  creerActivite,
  sessionDuJeton,
} from "@/lib/comptes/activite";
import { createClient } from "@/lib/supabase/server";
import { estUnePanne, nomsCookiesDeSession } from "@/lib/supabase/session";

/** Codes stables renvoyés aux écrans, sans détail technique. */
export type CodeInscription =
  | "EMAIL_DEJA_UTILISE"
  | "EMAIL_INVALIDE"
  | "MOT_DE_PASSE_REFUSE"
  | CodeImprevu;
export type CodeConnexion = "IDENTIFIANTS_INCORRECTS" | CodeImprevu;
type CodeImprevu = "TROP_DE_TENTATIVES" | "ERREUR_INTERNE";

function codeImprevu(erreur: AuthError): CodeImprevu {
  return erreur.status === 429 ? "TROP_DE_TENTATIVES" : "ERREUR_INTERNE";
}

/** Les 30 minutes de la connexion commencent. */
async function commencerActivite(jeton: string) {
  const repere = creerActivite(sessionDuJeton(jeton));
  (await cookies()).set(COOKIE_ACTIVITE, repere, OPTIONS_ACTIVITE);
}

export async function creerCompte(donnees: {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
}): Promise<CodeInscription | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: donnees.email,
    password: donnees.motDePasse,
    options: {
      data: {
        // La base recopie « nom » dans le profil : c'est le nom affiché.
        nom: `${donnees.prenom} ${donnees.nom}`,
        prenom: donnees.prenom,
      },
    },
  });

  if (error) {
    switch (error.code) {
      case "user_already_exists":
      case "email_exists":
        return "EMAIL_DEJA_UTILISE";
      case "email_address_invalid":
        return "EMAIL_INVALIDE";
      case "weak_password":
        return "MOT_DE_PASSE_REFUSE";
      default:
        return codeImprevu(error);
    }
  }

  // Sans session, la vérification de l'e-mail a été réactivée dans Supabase.
  if (!data.session) return "ERREUR_INTERNE";
  await commencerActivite(data.session.access_token);
  return null;
}

export async function ouvrirSession(donnees: {
  email: string;
  motDePasse: string;
}): Promise<CodeConnexion | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: donnees.email,
    password: donnees.motDePasse,
  });

  if (!error) {
    await commencerActivite(data.session.access_token);
    return null;
  }
  return error.code === "invalid_credentials"
    ? "IDENTIFIANTS_INCORRECTS"
    : codeImprevu(error);
}

/**
 * Ferme la session de cet appareil seulement. Rend `false` si Supabase n'a pas
 * pu la fermer : les cookies restent alors en place.
 *
 * `auth.signOut` ne convient pas ici : avec la portée « local », il efface les
 * cookies avant de savoir si Supabase a vraiment fermé la session.
 */
export async function fermerSession(): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getSession();
  if (error && estUnePanne(error)) return false;

  if (data.session) {
    // Malgré son nom, cet appel utilise le jeton de l'utilisateur, pas la clé secrète.
    const { error: refus } = await supabase.auth.admin.signOut(
      data.session.access_token,
      "local",
    );
    // La session ou le compte n'existe déjà plus.
    const dejaFermee =
      isAuthSessionMissingError(refus) ||
      (isAuthError(refus) && [401, 403, 404].includes(refus.status ?? 0));
    if (refus && !dejaFermee) return false;
  }

  const magasin = await cookies();
  nomsCookiesDeSession(magasin.getAll()).forEach((nom) => magasin.delete(nom));
  magasin.delete(COOKIE_ACTIVITE);
  return true;
}
