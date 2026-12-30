import "server-only";

import { after } from "next/server";

import { lireDemandeur, lireTexteAPreparer } from "@/lib/donnees/preparation";
import {
  commencerPreparation,
  echouerPreparation,
  enregistrerPreparation,
  reserverAppel,
  solderAppel,
  type Demandeur,
  type Passage,
  type RaisonEchec,
} from "@/lib/supabase/admin/preparation";

import { decouper, estimerTokens } from "./decouper";
import { calculerVecteurs, texteEnvoye } from "./gemini";
import {
  ATTENTES_TROP_DE_DEMANDES,
  EMBEDDINGS,
  PASSAGES_PAR_ENVOI,
  TOKENS_PAR_ENVOI,
} from "./reglages";

const attendre = (duree: number) =>
  new Promise<void>((finir) => setTimeout(finir, duree));
const enDollars = (tokens: number) => (tokens * EMBEDDINGS.prix) / 1_000_000;

const compter = (textes: string[]) =>
  textes.reduce((total, texte) => total + estimerTokens(texte), 0);

/** `depassee` : le document a changé entre-temps, une autre préparation s'en charge. */
type Echec = RaisonEchec | "depassee";

/** Le coût est réservé avant chaque envoi, même pour un nouvel essai (AD-13). */
async function envoyer(
  preparation: string,
  demandeur: Demandeur,
  textes: string[],
): Promise<number[][] | Echec> {
  const tokens = compter(textes);
  let refus = 0;
  while (true) {
    const reserve = await reserverAppel(preparation, demandeur, {
      demandes: textes.length,
      tokens,
      cout: enDollars(tokens),
    });
    if (!reserve) return "ia_indisponible";
    switch (reserve.etat) {
      case "limite":
        return "limite";
      case "verrouille":
        return "espace_verrouille";
      case "depassee":
        return "depassee";
      case "attendre":
        await attendre(reserve.secondes * 1000);
        continue;
    }
    const reponse = await calculerVecteurs(textes);
    if (reponse.etat === "recus") {
      const reels = reponse.tokens;
      await solderAppel(reserve.appel, true, reels, reels && enDollars(reels));
      return reponse.vecteurs;
    }
    // Refusé par Google : rien n'est facturé. En cas de panne, la réserve reste comptée.
    const gratuit = reponse.etat === "trop_de_demandes" || reponse.refuse;
    await solderAppel(reserve.appel, false, null, gratuit ? 0 : null);
    if (reponse.etat === "indisponible") return "ia_indisponible";
    if (refus === ATTENTES_TROP_DE_DEMANDES.length) return "trop_de_demandes";
    await attendre(ATTENTES_TROP_DE_DEMANDES[refus]);
    refus += 1;
  }
}

/** Des envois assez petits pour passer dans la minute de Google. */
function grouper(titre: string, textes: string[]): string[][] {
  const envois: string[][] = [];
  let place = 0;
  for (const texte of textes) {
    const tokens = estimerTokens(texteEnvoye(titre, texte));
    const dernier = envois.at(-1);
    if (dernier && dernier.length < PASSAGES_PAR_ENVOI && tokens <= place) {
      dernier.push(texte);
      place -= tokens;
    } else {
      envois.push([texte]);
      place = TOKENS_PAR_ENVOI - tokens;
    }
  }
  return envois;
}

async function calculerEtRanger(
  document: string,
  preparation: string,
  demandeur: Demandeur,
): Promise<Echec | null> {
  // Lu après le début : si le texte change ensuite, la base refusera ces passages.
  const lu = await lireTexteAPreparer(document);
  if (lu === "panne") return "ia_indisponible";
  // Invisible : l'espace vient de se verrouiller, ou le document est supprimé.
  if (!lu) return "espace_verrouille";
  const passages: Passage[] = [];
  for (const envoi of grouper(lu.titre, decouper(lu.texte))) {
    const vecteurs = await envoyer(
      preparation,
      demandeur,
      envoi.map((texte) => texteEnvoye(lu.titre, texte)),
    );
    if (!Array.isArray(vecteurs)) return vecteurs;
    envoi.forEach((texte, i) => passages.push({ texte, vecteur: vecteurs[i] }));
  }
  switch (await enregistrerPreparation(preparation, demandeur, passages)) {
    case "enregistree":
      return null;
    case "depassee":
      return "depassee";
    case "verrouille":
      return "espace_verrouille";
    case null:
      return "ia_indisponible";
  }
}

async function terminer(document: string, preparation: string, demandeur: Demandeur) {
  let echec: Echec | null;
  try {
    echec = await calculerEtRanger(document, preparation, demandeur);
  } catch {
    // Une erreur imprévue peut contenir le texte : elle n'est pas écrite.
    console.error("IA : une préparation s'est arrêtée (erreur imprévue).");
    echec = "ia_indisponible";
  }
  if (echec && echec !== "depassee") await echouerPreparation(preparation, echec);
}

/** Après un enregistrement : ne fait pas attendre la réponse (AD-7). */
export function preparerApresReponse(document: string) {
  after(async () => {
    const demandeur = await lireDemandeur();
    if (!demandeur) return;
    const debut = await commencerPreparation(document, demandeur, false);
    if (debut?.etat !== "commencee") return;
    await terminer(document, debut.preparation, demandeur);
  });
}

/** « Réessayer » : dit tout de suite si la préparation a pu commencer. */
export async function relancerPreparation(
  document: string,
): Promise<"commencee" | "deja" | "limite" | "verrouille" | "introuvable" | "panne"> {
  const demandeur = await lireDemandeur();
  const debut =
    demandeur && (await commencerPreparation(document, demandeur, true));
  if (!debut) return "panne";
  if (debut.etat === "commencee") {
    after(() => terminer(document, debut.preparation, demandeur));
  }
  return debut.etat;
}
