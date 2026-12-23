"use server";

import type { EtatFormulaire } from "@/components/formulaire-compte";
import { ACCUEIL, adresseInterne } from "@/lib/adresses";
import {
  MESSAGE_EMAIL_DEJA_UTILISE,
  MESSAGE_EMAIL_INVALIDE,
  MESSAGE_MOT_DE_PASSE_REFUSE,
  validerConnexion,
  validerInscription,
  type ChampConnexion,
  type ChampInscription,
} from "@/lib/comptes/validation";
import { creerCompte, ouvrirSession } from "@/lib/donnees/comptes";

import {
  CONNEXION_IMPOSSIBLE,
  INSCRIPTION_IMPOSSIBLE,
  TROP_DE_TENTATIVES,
} from "./messages";

/** Soit un refus à afficher, soit la page à ouvrir. */
type Reponse<Champ extends string> =
  | { refus: EtatFormulaire<Champ> }
  | { destination: string };

export async function inscrire(
  formulaire: FormData,
): Promise<Reponse<ChampInscription>> {
  const saisie = validerInscription(formulaire);
  if (!saisie.ok) return { refus: { erreurs: saisie.erreurs } };

  switch (await creerCompte(saisie.donnees)) {
    case null:
      return { destination: ACCUEIL };
    case "EMAIL_DEJA_UTILISE":
      return { refus: { erreurs: { email: MESSAGE_EMAIL_DEJA_UTILISE } } };
    case "EMAIL_INVALIDE":
      return { refus: { erreurs: { email: MESSAGE_EMAIL_INVALIDE } } };
    case "MOT_DE_PASSE_REFUSE":
      return {
        refus: { erreurs: { motDePasse: MESSAGE_MOT_DE_PASSE_REFUSE } },
      };
    case "TROP_DE_TENTATIVES":
      return { refus: { message: TROP_DE_TENTATIVES } };
    default:
      return { refus: { message: INSCRIPTION_IMPOSSIBLE } };
  }
}

export async function connecter(
  formulaire: FormData,
): Promise<Reponse<ChampConnexion>> {
  const saisie = validerConnexion(formulaire);
  if (!saisie.ok) return { refus: { erreurs: saisie.erreurs } };

  switch (await ouvrirSession(saisie.donnees)) {
    case null:
      return { destination: adresseInterne(formulaire.get("retour")) };
    case "IDENTIFIANTS_INCORRECTS":
      return {
        refus: { message: "Adresse e-mail ou mot de passe incorrect." },
      };
    case "TROP_DE_TENTATIVES":
      return { refus: { message: TROP_DE_TENTATIVES } };
    default:
      return { refus: { message: CONNEXION_IMPOSSIBLE } };
  }
}
