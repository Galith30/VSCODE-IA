import "server-only";

import type { z } from "zod";

import { noterEchecBase } from "@/lib/donnees/journal";

import { creerClientAdmin } from "./client";

/** Appelle une fonction de la base. Rend `null` en cas d'échec, déjà noté dans le journal. */
export async function appeler<S extends z.ZodType>(
  fonction: string,
  parametres: object,
  schema: S,
): Promise<z.infer<S> | null> {
  try {
    const supabase = creerClientAdmin();
    if (!supabase) {
      noterEchecBase(`${fonction}, sans SUPABASE_SECRET_KEY,`, null);
      return null;
    }
    const { data, error } = await supabase.rpc(fonction, parametres);
    if (!error) return schema.safeParse(data).data ?? null;
    noterEchecBase(fonction, error.code);
  } catch {
    noterEchecBase(fonction, null);
  }
  return null;
}
