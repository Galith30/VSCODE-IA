import "server-only";

import { ApiError, FinishReason, GoogleGenAI, ThinkingLevel } from "@google/genai";

import { noterEchecIA } from "@/lib/donnees/journal";

import { CONSIGNE, FORMAT_REPONSE } from "./consigne";
import { DELAI_REDACTION, DELAI_REPONSE, EMBEDDINGS, REDACTION } from "./reglages";

export type ReponseVecteurs =
  /** `tokens` est vide si Google ne les a pas donnés. */
  | { etat: "recus"; vecteurs: number[][]; tokens: number | null }
  | { etat: "trop_de_demandes" }
  /** `refuse` : Google a répondu non, donc rien n'est facturé. */
  | { etat: "indisponible"; refuse: boolean };

/** Demande un vecteur par texte. Un seul essai : c'est l'appelant qui décide de réessayer. */
export async function calculerVecteurs(
  textes: string[],
  delai = DELAI_REPONSE,
): Promise<ReponseVecteurs> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    noterEchecIA("clé absente");
    return { etat: "indisponible", refuse: true };
  }
  try {
    const { embeddings = [], usageMetadata } = await new GoogleGenAI({
      apiKey,
    }).models.embedContent({
      model: EMBEDDINGS.modele,
      // Un contenu par texte : réunis dans un seul, ils ne donneraient qu'un vecteur.
      contents: textes.map((text) => ({ parts: [{ text }] })),
      config: {
        outputDimensionality: EMBEDDINGS.dimensions,
        abortSignal: AbortSignal.timeout(delai),
      },
    });
    const vecteurs = embeddings.map(({ values = [] }) => values);
    const complets =
      vecteurs.length === textes.length &&
      vecteurs.every(
        (vecteur) =>
          vecteur.length === EMBEDDINGS.dimensions && vecteur.every(Number.isFinite),
      );
    if (!complets) {
      noterEchecIA("réponse incomplète");
      return { etat: "indisponible", refuse: false };
    }
    return { etat: "recus", vecteurs, tokens: usageMetadata?.promptTokenCount ?? null };
  } catch (erreur) {
    return lireEchec(erreur);
  }
}

/** Pourquoi Google n'a pas répondu. Jamais son message : il peut reprendre le texte envoyé. */
function lireEchec(
  erreur: unknown,
): { etat: "trop_de_demandes" } | { etat: "indisponible"; refuse: boolean } {
  if (!(erreur instanceof ApiError)) {
    noterEchecIA("sans réponse");
    return { etat: "indisponible", refuse: false };
  }
  noterEchecIA(`statut ${erreur.status}`);
  return erreur.status === 429
    ? { etat: "trop_de_demandes" }
    : // Une panne de Google (5xx) a pu arriver après le calcul.
      { etat: "indisponible", refuse: erreur.status < 500 };
}

/** Les tokens comptés par Google. `null` : il ne les a pas donnés. */
type Usage = { lus: number; ecrits: number } | null;
export type ReponseRedaction = { usage: Usage } & (
  | { etat: "recue" }
  | { etat: "trop_de_demandes" }
  | { etat: "indisponible"; refuse: boolean }
);

/**
 * Fait rédiger une réponse, avec la consigne de l'assistant. `surMorceau` reçoit le texte
 * brut dès qu'il arrive. Un seul essai. L'IA n'a aucun outil : elle ne peut qu'écrire.
 */
export async function ecrireReponse(
  demande: string,
  surMorceau: (morceau: string) => void,
): Promise<ReponseRedaction> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    noterEchecIA("clé absente");
    return { etat: "indisponible", refuse: true, usage: null };
  }
  let usage: Usage = null;
  let fin: FinishReason | undefined;
  try {
    const flux = await new GoogleGenAI({ apiKey }).models.generateContentStream({
      model: REDACTION.modele,
      contents: [{ role: "user", parts: [{ text: demande }] }],
      config: {
        systemInstruction: CONSIGNE,
        responseMimeType: "application/json",
        responseJsonSchema: FORMAT_REPONSE,
        maxOutputTokens: REDACTION.tokensEcrits,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        abortSignal: AbortSignal.timeout(DELAI_REDACTION),
      },
    });
    for await (const { text, candidates, usageMetadata } of flux) {
      if (usageMetadata?.promptTokenCount) {
        const { promptTokenCount, candidatesTokenCount, thoughtsTokenCount } = usageMetadata;
        usage = {
          lus: promptTokenCount,
          ecrits: (candidatesTokenCount ?? 0) + (thoughtsTokenCount ?? 0),
        };
      }
      fin = candidates?.[0]?.finishReason ?? fin;
      if (text) surMorceau(text);
    }
  } catch (erreur) {
    // Coupé en route : le compte déjà reçu est incomplet, la réserve reste.
    return { ...lireEchec(erreur), usage: null };
  }
  if (fin !== FinishReason.STOP) {
    // Trop longue, ou bloquée par Google : la réponse n'est pas entière.
    noterEchecIA("réponse incomplète");
    return { etat: "indisponible", refuse: false, usage };
  }
  return { etat: "recue", usage };
}
