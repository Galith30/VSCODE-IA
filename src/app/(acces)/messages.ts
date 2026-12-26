import type { MessageConnexion } from "@/lib/adresses";

export const TROP_DE_TENTATIVES =
  "Trop d'essais. Patientez quelques minutes puis réessayez.";

// Affichés par le serveur si Supabase ne répond pas, et par le navigateur si
// c'est notre serveur qui ne répond pas.
export const CONNEXION_IMPOSSIBLE =
  "Connexion impossible. Vérifiez votre réseau.";
export const ENVOI_IMPOSSIBLE =
  "Impossible d'envoyer le lien. Vérifiez votre connexion puis réessayez.";
export const CHANGEMENT_IMPOSSIBLE =
  "Impossible d'enregistrer votre mot de passe. Vérifiez votre connexion puis réessayez.";
export const INSCRIPTION_IMPOSSIBLE =
  "Impossible de créer votre compte. Vérifiez votre connexion puis réessayez.";

export const MESSAGES_CONNEXION: Record<MessageConnexion, string> = {
  deconnecte: "Vous êtes déconnecté.",
  "mot-de-passe-modifie":
    "Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe.",
  "mot-de-passe-modifie-appareils":
    "Mot de passe modifié, mais vos autres appareils sont peut-être encore connectés. Déconnectez-vous sur chacun d'eux. Ici, connectez-vous avec votre nouveau mot de passe.",
  inactivite:
    "Vous avez été déconnecté après 30 minutes sans activité. Reconnectez-vous.",
  "session-expiree": "Votre session a expiré. Reconnectez-vous.",
};
