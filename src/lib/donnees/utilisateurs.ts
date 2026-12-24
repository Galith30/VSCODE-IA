import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

import { noterEchecBase } from "./journal";

const schemaUtilisateurs = z.array(
  z.object({
    id: z.string(),
    nom: z.string(),
    email: z.string(),
    role: z.enum(["collaborateur", "administrateur"]),
    inscrit_le: z.string().nullable(),
  }),
);

export type Utilisateur = z.infer<typeof schemaUtilisateurs>[number];

/**
 * Tous les comptes, du plus ancien au plus récent. La base refuse elle-même
 * toute personne qui n'est pas administrateur. Rend `null` en cas d'échec.
 */
export async function listerUtilisateurs(): Promise<Utilisateur[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lister_utilisateurs");
  if (error) {
    noterEchecBase("lister_utilisateurs", error.code);
    return null;
  }
  return schemaUtilisateurs.safeParse(data).data ?? null;
}
