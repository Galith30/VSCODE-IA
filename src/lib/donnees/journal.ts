import "server-only";

/**
 * Laisse une trace d'un échec de la base dans le journal du serveur.
 *
 * Seuls le nom de la fonction et le code d'erreur sont écrits. Le message de la
 * base ne l'est jamais : il pourrait contenir une valeur envoyée, comme une
 * preuve. Un code d'erreur inattendu est remplacé, pour la même raison.
 */
export function noterEchecBase(fonction: string, code: unknown) {
  const connu = typeof code === "string" && /^[A-Z0-9]{5,8}$/.test(code);
  console.error(`Base : ${fonction} a échoué (${connu ? code : "sans code"}).`);
}

/** La même trace, pour un échec de l'espace de stockage. Jamais de nom de fichier. */
export function noterEchecFichier(action: string, status: unknown) {
  const connu = typeof status === "number" ? `statut ${status}` : "sans statut";
  console.error(`Fichiers : ${action} a échoué (${connu}).`);
}

/** La même trace, pour un échec du service des comptes. Jamais d'adresse e-mail. */
export function noterEchecCompte(
  action: string,
  erreur: { name?: string; status?: number; code?: string },
) {
  const { name = "", status, code = "" } = erreur;
  const details = [
    /^[A-Za-z]{3,50}$/.test(name) && name,
    typeof status === "number" && `statut ${status}`,
    /^[a-z_]{3,50}$/.test(code) && code,
  ].filter(Boolean);
  console.error(
    `Comptes : ${action} a échoué (${details.join(", ") || "sans détail"}).`,
  );
}

/** La même trace, pour un échec de Gemini. Jamais de texte, ni le message de Google. */
export function noterEchecIA(
  raison:
    | "clé absente"
    | "réponse incomplète"
    | "format non suivi"
    | "sans réponse"
    | `statut ${number}`,
) {
  console.error(`IA : l'appel à Gemini a échoué (${raison}).`);
}
