import "server-only";

import { AVEU, type CodeErreur, type Evenement, type Source } from "@/lib/assistant/echange";
import { enregistrerEchange, trouverPassages } from "@/lib/donnees/conversations";
import { solderAppel } from "@/lib/supabase/admin/preparation";
import {
  reserverQuestion,
  reserverRedaction,
  terminerQuestion,
  type RedactionEnvoyee,
} from "@/lib/supabase/admin/questions";

import type { PassageTrouve } from "./consigne";
import { estimerTokens } from "./decouper";
import { rechercheEnvoyee } from "./formats";
import { calculerVecteurs } from "./gemini";
import { estimerRedaction, rediger } from "./rediger";
import { DELAI_RECHERCHE, enDollars } from "./reglages";

const CODES = {
  limite: "QUOTA_ATTEINT",
  plafond: "PLAFOND_ATTEINT",
  occupe: "TROP_DE_QUESTIONS",
  trop_de_demandes: "TROP_DE_QUESTIONS",
  indisponible: "IA_INDISPONIBLE",
  terminee: "IA_INDISPONIBLE",
} as const satisfies Record<string, CodeErreur>;

/** La question, transformée en nombres, ou le code de l'échec. */
async function chercherVecteur(
  texte: string,
  appel: string,
): Promise<number[] | CodeErreur> {
  const reponse = await calculerVecteurs([texte], DELAI_RECHERCHE);
  if (reponse.etat === "recus") {
    const reels = reponse.tokens;
    await solderAppel(appel, true, reels, reels && enDollars(reels));
    return reponse.vecteurs[0];
  }
  const gratuit = reponse.etat === "trop_de_demandes" || reponse.refuse;
  await solderAppel(appel, false, null, gratuit ? 0 : null);
  return CODES[reponse.etat];
}

/** Un document par source, dans l'ordre des passages, même utilisé plusieurs fois. */
const enSources = (utilises: PassageTrouve[]): Source[] =>
  [...new Map(utilises.map(({ document, titre }) => [document, titre]))].map(
    ([id, titre]) => ({ id, titre, visibilite: "partage" }),
  );

/**
 * Répond à une question, du compteur à l'enregistrement. `envoyer` transmet chaque
 * événement à l'écran. Toute réponse compte dans les questions du jour, même l'aveu, et même
 * coupée après un début de texte. Une panne sans aucun texte ne compte pas. La question ne doit pas être vide ni trop longue.
 */
export async function repondre(
  question: string,
  personne: string,
  envoyer: (evenement: Evenement) => void,
): Promise<void> {
  const echouer = (code: CodeErreur) => envoyer({ type: "erreur", code });
  const recherche = rechercheEnvoyee(question);
  const tokens = estimerTokens(recherche);
  const compte = await reserverQuestion(personne, { tokens, cout: enDollars(tokens) });
  if (compte?.etat !== "reserve") return echouer(compte ? CODES[compte.etat] : "IA_INDISPONIBLE");

  let reussie = false;
  let redaction: RedactionEnvoyee | null = null;
  const avouer = async () => {
    reussie = true;
    envoyer({ type: "fin", etat: "introuvable" });
    await enregistrerEchange(compte.question, question, {
      texte: AVEU,
      etat: "introuvable",
      utilises: [],
    });
  };

  try {
    const vecteur = await chercherVecteur(recherche, compte.appel);
    if (!Array.isArray(vecteur)) return echouer(vecteur);
    const passages = await trouverPassages(vecteur);
    if (!passages) return echouer("IA_INDISPONIBLE");
    // Rien d'assez proche : l'IA n'est pas appelée.
    if (!passages.length) return await avouer();

    const reserve = await reserverRedaction(compte.question, estimerRedaction(question, passages));
    if (reserve?.etat !== "reserve") {
      return echouer(reserve ? CODES[reserve.etat] : "IA_INDISPONIBLE");
    }
    // Comptée au maximum tant que le coût réel n'est pas connu.
    redaction = { appel: reserve.appel, tokens: null, cout: null };
    const { resultat, ...reel } = await rediger(question, passages, (texte) => {
      // Un texte affiché compte, même si la réponse se coupe ensuite.
      reussie = true;
      envoyer({ type: "texte", texte });
    });
    redaction = { ...redaction, ...reel };
    switch (resultat.etat) {
      case "introuvable":
        return await avouer();
      case "repondu":
        reussie = true;
        envoyer({ type: "sources", sources: enSources(resultat.utilises) });
        envoyer({ type: "fin", etat: "repondu" });
        return await enregistrerEchange(compte.question, question, {
          ...resultat,
          etat: "complete",
        });
      default:
        return echouer(CODES[resultat.etat]);
    }
  } finally {
    await terminerQuestion(compte.question, reussie, redaction);
  }
}
