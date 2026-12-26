import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseEnv } from "./env";

// Pas encore utilisé. Attention : tel quel, il écrirait un cookie de connexion de
// 400 jours, alors que fermer le navigateur doit déconnecter (voir session.ts).
export function createClient() {
  const { url, publishableKey } = getSupabaseEnv();
  return createBrowserClient(url, publishableKey);
}
