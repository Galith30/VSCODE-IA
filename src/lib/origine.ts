/**
 * Seules nos pages peuvent appeler nos routes. Un autre site ne peut pas envoyer
 * du JSON sans autorisation du navigateur, ni cacher son origine.
 */
export function vientDeNosPages({ headers }: Request): boolean {
  if (!headers.get("content-type")?.startsWith("application/json")) return false;
  const hote = headers.get("x-forwarded-host") ?? headers.get("host");
  try {
    return new URL(headers.get("origin") ?? "").host === hote;
  } catch {
    return false;
  }
}
