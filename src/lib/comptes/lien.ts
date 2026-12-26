/** Le jeton du lien reçu par e-mail, ou `null` s'il ne peut pas être bon. */
export function lireJeton(valeur: unknown): string | null {
  return typeof valeur === "string" && /^[A-Za-z0-9_-]{20,200}$/.test(valeur)
    ? valeur
    : null;
}
