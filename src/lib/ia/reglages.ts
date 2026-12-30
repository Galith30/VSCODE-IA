/**
 * Tous les réglages de l'IA (AD-13). Les limites de Google sont celles de l'offre
 * gratuite, lues dans Google AI Studio le 2026-12-30, pour tout le projet.
 */

/**
 * La ressemblance minimum entre une recherche et un document, de 0 à 1. Plus haut : moins
 * de documents sans rapport, mais un bon document peut manquer. Plus bas : l'inverse.
 * Mesurée le 2026-12-30 avec `outils/mesurer-seuil.mts` : le bon document le moins proche
 * a 0,639. À mesurer à nouveau si le modèle ou le format des textes change.
 */
export const SEUIL_RESSEMBLANCE = 0.62;

// Les limites de l'application. `tests/ia-reglages.test.ts` vérifie leurs vraies
// valeurs : il échoue tant qu'elles sont abaissées pour un essai.
export const PREPARATIONS_PAR_JOUR = 30;
export const RECHERCHES_PAR_JOUR = 100;
export const PLAFOND_PAR_JOUR = 1;

/** Transforme un texte en nombres. Changer de modèle oblige à tout préparer à nouveau. */
export const EMBEDDINGS = {
  modele: "gemini-embedding-2",
  dimensions: 768,
  /** En dollars, pour un million de tokens lus. */
  prix: 0.2,
  demandesParMinute: 100,
  tokensParMinute: 30_000,
  demandesParJour: 1_000,
};
export const enDollars = (tokens: number) => (tokens * EMBEDDINGS.prix) / 1_000_000;

/** Sans réponse de Google après 30 secondes, l'appel est abandonné. */
export const DELAI_REPONSE = 30_000;
/** Une recherche n'attend pas aussi longtemps : les mots exacts prennent le relais. */
export const DELAI_RECHERCHE = 8_000;
/** Les mêmes mots, avec un autre filtre : pas de nouvelle recherche pendant 15 minutes. */
export const MEMOIRE_RECHERCHE = 15 * 60_000;
/** Après une panne, les mêmes mots ne sont pas renvoyés à Google pendant une minute. */
export const MEMOIRE_PANNE = 60_000;

/** « Trop de demandes » : l'attente avant chaque nouvel essai, en millisecondes. */
export const ATTENTES_TROP_DE_DEMANDES = [10_000, 30_000, 60_000];

/** En caractères. La fin d'un passage est répétée au début du suivant. */
export const TAILLE_PASSAGE = 1_800;
export const REPETITION = 180;

/** Passages envoyés ensemble. Google compte peut-être une demande pour chacun. */
export const PASSAGES_PAR_ENVOI = 20;
/** La moitié d'une minute de Google. Un passage seul reste toujours en dessous. */
export const TOKENS_PAR_ENVOI = 15_000;
