/** Sans activité pendant ce temps, on est déconnecté. */
export const DUREE_CONNEXION = 30 * 60;
/** On prévient la personne avant la déconnexion. */
export const DELAI_AVERTISSEMENT = 60;

export type ReponseConnexion =
  | { etat: "active"; secondes: number }
  | { etat: "expiree" };
