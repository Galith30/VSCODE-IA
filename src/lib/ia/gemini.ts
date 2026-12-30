import "server-only";

import { ApiError, GoogleGenAI } from "@google/genai";

import { noterEchecIA } from "@/lib/donnees/journal";

import { DELAI_REPONSE, EMBEDDINGS } from "./reglages";

/** Ce que Google reçoit pour un passage : la forme qu'il conseille pour un document. */
export const texteEnvoye = (titre: string, passage: string) =>
  `title: ${titre} | text: ${passage}`;

export type ReponseVecteurs =
  /** `tokens` est vide si Google ne les a pas donnés. */
  | { etat: "recus"; vecteurs: number[][]; tokens: number | null }
  | { etat: "trop_de_demandes" }
  /** `refuse` : Google a répondu non, donc rien n'est facturé. */
  | { etat: "indisponible"; refuse: boolean };

/** Demande un vecteur par texte. Un seul essai : c'est l'appelant qui décide de réessayer. */
export async function calculerVecteurs(textes: string[]): Promise<ReponseVecteurs> {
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
        abortSignal: AbortSignal.timeout(DELAI_REPONSE),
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
    // Jamais le message de Google : il peut reprendre le texte envoyé.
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
}
