import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "../env";

/**
 * L'accès avec la clé secrète (AD-5). Seuls les fichiers de ce dossier l'utilisent, et
 * `tests/cle-secrete.test.ts` le vérifie. Dans les tables de l'IA, la base ne lui permet
 * que neuf fonctions (migrations 0013 à 0015). Rend `null` si la clé manque dans les réglages.
 */
export function creerClientAdmin() {
  const cle = process.env.SUPABASE_SECRET_KEY;
  if (!cle) return null;
  return createClient(getSupabaseEnv().url, cle, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
