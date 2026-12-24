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
