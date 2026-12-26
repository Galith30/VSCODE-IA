import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { getSupabaseEnv } from "./env";
import { jusquALaFermeture } from "./session";

/** `signal` : abandonne les appels en cours si le navigateur a renoncé. */
export async function createClient(signal?: AbortSignal) {
  const { url, publishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    ...(signal && {
      global: {
        fetch: (adresse: RequestInfo | URL, options?: RequestInit) =>
          fetch(adresse, { ...options, signal }),
      },
    }),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, jusquALaFermeture(options));
          });
        } catch {
          // Server Components cannot write cookies; src/proxy.ts refreshes sessions.
        }
      },
    },
  });
}
