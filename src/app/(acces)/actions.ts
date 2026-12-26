"use server";

import type { EtatFormulaire } from "@/components/formulaire-compte";
import { ACCUEIL, adresseConnexion, adresseInterne } from "@/lib/adresses";
import {
  MESSAGE_EMAIL_DEJA_UTILISE,
  MESSAGE_EMAIL_INVALIDE,
  MESSAGE_MOT_DE_PASSE_IDENTIQUE,
  MESSAGE_MOT_DE_PASSE_REFUSE,
  validerConnexion,
  validerDemandeLien,
  validerInscription,
  validerNouveauMotDePasse,
  type ChampConnexion,
  type ChampDemandeLien,
  type ChampInscription,
  type ChampNouveauMotDePasse,
} from "@/lib/comptes/validation";
import {
  creerCompte,
  fermerSession,
  ouvrirSession,
} from "@/lib/donnees/comptes";
import { changerMotDePasse, demanderLien } from "@/lib/donnees/mot-de-passe";

import {
  CHANGEMENT_IMPOSSIBLE,
  CONNEXION_IMPOSSIBLE,
  ENVOI_IMPOSSIBLE,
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

export async function demanderNouveauLien(
  formulaire: FormData,
): Promise<{ refus: EtatFormulaire<ChampDemandeLien> } | { envoye: true }> {
  const saisie = validerDemandeLien(formulaire);
  if (!saisie.ok) return { refus: { erreurs: saisie.erreurs } };

  const reponse = await demanderLien(saisie.donnees.email);
  switch (reponse.etat) {
    case "envoye":
      return { envoye: true };
    case "trop_de_demandes": {
      const minutes = Math.max(1, Math.ceil(reponse.secondes / 60));
      const attente = `${minutes} minute${minutes > 1 ? "s" : ""}`;
      return {
        refus: {
          message: `Vous avez demandé trop de liens. Réessayez dans ${attente}.`,
        },
      };
    }
    case "panne":
      return { refus: { message: ENVOI_IMPOSSIBLE } };
  }
}

export async function enregistrerMotDePasse(
  formulaire: FormData,
): Promise<
  | Reponse<ChampNouveauMotDePasse>
  | { lienPerdu: "refuse" | "interrompu" }
  | { refus: EtatFormulaire<ChampNouveauMotDePasse>; reprise: string }
> {
  const saisie = validerNouveauMotDePasse(formulaire);
  if (!saisie.ok) return { refus: { erreurs: saisie.erreurs } };

  const echec = await changerMotDePasse(
    formulaire.get("jeton"),
    saisie.donnees.motDePasse,
    formulaire.get("reprise"),
  );
  if (echec && typeof echec === "object") {
    return {
      refus: { erreurs: { motDePasse: MESSAGE_MOT_DE_PASSE_IDENTIQUE } },
      reprise: echec.reprise,
    };
  }
  switch (echec) {
    case null:
    case "SESSIONS_NON_FERMEES":
      // Le mot de passe est changé : ce navigateur oublie sa session.
      await fermerSession();
      return {
        destination: adresseConnexion({
          message: echec
            ? "mot-de-passe-modifie-appareils"
            : "mot-de-passe-modifie",
        }),
      };
    case "LIEN_REFUSE":
      return { lienPerdu: "refuse" };
    case "CHANGEMENT_INTERROMPU":
      return { lienPerdu: "interrompu" };
    case "TROP_DE_TENTATIVES":
      return { refus: { message: TROP_DE_TENTATIVES } };
    case "ERREUR_INTERNE":
      return { refus: { message: CHANGEMENT_IMPOSSIBLE } };
  }
}
