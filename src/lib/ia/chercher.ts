import "server-only";

import { lireDemandeur } from "@/lib/donnees/preparation";
import { reserverRecherche, solderAppel } from "@/lib/supabase/admin/preparation";

import { estimerTokens } from "./decouper";
import { rechercheEnvoyee } from "./formats";
import { calculerVecteurs } from "./gemini";
import {
  DELAI_RECHERCHE,
  MEMOIRE_PANNE,
  MEMOIRE_RECHERCHE,
  enDollars,
} from "./reglages";

/**
 * Les dernières recherches dans les documents partagés, par personne : changer de filtre
 * ne coûte rien. Dans la mémoire du serveur seulement, jamais écrites. Une recherche dans
 * l'espace personnel n'y entre pas. Un vecteur `null` : Google vient d'échouer.
 */
const recentes = new Map<string, { vecteur: number[] | null; fin: number }>();
const RECENTES_MAX = 500;

function retenir(cle: string, vecteur: number[] | null) {
  const maintenant = Date.now();
  recentes.delete(cle);
  for (const [ancienne, { fin }] of recentes) {
    // Trop nombreuses : les plus anciennes partent, même encore valables.
    if (fin <= maintenant || recentes.size >= RECENTES_MAX) recentes.delete(ancienne);
  }
  const duree = vecteur ? MEMOIRE_RECHERCHE : MEMOIRE_PANNE;
  recentes.set(cle, { vecteur, fin: maintenant + duree });
}

/**
 * Les mots cherchés, transformés en nombres. `null` : l'IA ne peut pas servir (panne ou
 * limite), à l'appelant de chercher par mots exacts. Un seul essai, sans attendre.
 */
export async function vecteurDeRecherche(
  recherche: string,
  portee: "partage" | "personnel",
): Promise<number[] | "VERROUILLE" | null> {
  const demandeur = await lireDemandeur();
  if (!demandeur) return null;
  const personnel = portee === "personnel";
  const cle = `${demandeur.personne} ${recherche.toLowerCase()}`;
  const connue = personnel ? undefined : recentes.get(cle);
  if (connue && connue.fin > Date.now()) return connue.vecteur;

  const texte = rechercheEnvoyee(recherche);
  const tokens = estimerTokens(texte);
  // La base vérifie d'abord que l'espace est ouvert, puis les limites.
  const reserve = await reserverRecherche(demandeur, personnel, {
    tokens,
    cout: enDollars(tokens),
  });
  if (reserve?.etat === "verrouille") return "VERROUILLE";
  if (reserve?.etat !== "reserve") return null;

  const reponse = await calculerVecteurs([texte], DELAI_RECHERCHE);
  if (reponse.etat !== "recus") {
    const gratuit = reponse.etat === "trop_de_demandes" || reponse.refuse;
    await solderAppel(reserve.appel, false, null, gratuit ? 0 : null);
    if (!personnel) retenir(cle, null);
    return null;
  }
  const reels = reponse.tokens;
  await solderAppel(reserve.appel, true, reels, reels && enDollars(reels));
  const [vecteur] = reponse.vecteurs;
  if (!personnel) retenir(cle, vecteur);
  return vecteur;
}
