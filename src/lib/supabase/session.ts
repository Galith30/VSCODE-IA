import { isAuthApiError, isAuthError } from "@supabase/supabase-js";

/**
 * Une panne (réseau coupé, service en erreur ou trop sollicité) ne dit rien de
 * la session. Il ne faut donc pas annoncer une session expirée.
 */
export function estUnePanne(erreur: unknown): boolean {
  if (!isAuthError(erreur)) return true;
  if (erreur.name === "AuthRetryableFetchError") return true;
  if (erreur.name === "AuthUnknownError") return true;
  return (
    isAuthApiError(erreur) && (erreur.status === 429 || erreur.status >= 500)
  );
}

/** Les cookies où @supabase/ssr range la session, parfois en plusieurs morceaux. */
export function nomsCookiesDeSession(cookies: { name: string }[]): string[] {
  return cookies
    .map(({ name }) => name)
    .filter((nom) => /^sb-.+-auth-token(\.\d+)?$/.test(nom));
}
