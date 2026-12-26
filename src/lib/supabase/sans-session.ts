import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "./env";

/**
 * Un accès de simple visiteur, qui ne lit et n'écrit aucun cookie. La session
 * ouverte par le lien d'un e-mail reste ainsi dans la mémoire du serveur, le
 * temps de changer le mot de passe.
 */
export function creerClientSansSession() {
  const { url, publishableKey } = getSupabaseEnv();
  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
