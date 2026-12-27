/**
 * Seules nos pages peuvent appeler nos routes. Un autre site ne peut pas envoyer
 * du JSON sans autorisation du navigateur, ni cacher son origine. Avec un fichier,
 * le format « multipart » ne demande pas cette autorisation : l'origine suffit.
 */
export function vientDeNosPages(
  { headers }: Request,
  type: "application/json" | "multipart/form-data" = "application/json",
): boolean {
  if (!headers.get("content-type")?.startsWith(type)) return false;
  const hote = headers.get("x-forwarded-host") ?? headers.get("host");
  try {
    return new URL(headers.get("origin") ?? "").host === hote;
  } catch {
    return false;
  }
}
