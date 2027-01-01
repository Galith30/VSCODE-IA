// Ce que l'écran et le serveur de l'assistant se disent. Aucun secret ici.

export const QUESTION_MAX = 2_000;

/** Sans les espaces autour, ni les signes que la base refuse. */
export const nettoyerQuestion = (question: string) =>
  question.replaceAll("\0", "").trim().toWellFormed();

/** Un document utilisé dans la réponse. Dans ce lot, toujours partagé. */
export type Source = { id: string; titre: string; visibilite: "partage" };

export type CodeErreur =
  | "SESSION_EXPIREE"
  | "QUESTION_REFUSEE"
  /** La limite de la personne, puis celle de toute l'application. */
  | "QUOTA_ATTEINT"
  | "PLAFOND_ATTEINT"
  /** La minute de Google est pleine. */
  | "TROP_DE_QUESTIONS"
  | "IA_INDISPONIBLE";

/**
 * La réponse du serveur : un événement par ligne (AD-11). Le premier « texte » n'arrive
 * qu'après la vérification des sources. Le dernier est « fin » ou « erreur ».
 */
export type Evenement =
  | { type: "debut" }
  | { type: "texte"; texte: string }
  | { type: "sources"; sources: Source[] }
  | { type: "fin"; etat: "repondu" | "introuvable" }
  | { type: "erreur"; code: CodeErreur };

/** Ce que l'assistant répond quand aucun passage ne convient (INV-18). */
export const AVEU = "Je n'ai pas trouvé cette information dans les documents de NexaWorks.";
