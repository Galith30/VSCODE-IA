import "server-only";

import { z } from "zod";

import { schemaStatut, type Statuts } from "@/lib/documents/statut";
import { createClient } from "@/lib/supabase/server";
import type { Demandeur } from "@/lib/supabase/admin/preparation";

import { noterEchecBase } from "./journal";

// Tout ce qui se lit avec la session de la personne : ses droits s'appliquent.

const schemaJeton = z.object({ sub: z.uuid(), session_id: z.uuid() });

/** La personne et sa session, dans un jeton dont la signature est vérifiée. */
export async function lireDemandeur(): Promise<Demandeur | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const jeton = schemaJeton.safeParse(data?.claims);
  if (!jeton.success) return null;
  return { personne: jeton.data.sub, session: jeton.data.session_id };
}

/** Un dossier personnel n'est rendu que si l'espace est encore ouvert (INV-25). */
export async function lireTexteAPreparer(
  id: string,
): Promise<{ titre: string; texte: string } | "panne" | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .select("titre, texte")
    .eq("id", id)
    .maybeSingle<{ titre: string; texte: string }>();
  if (!error) return data;
  noterEchecBase("lire un texte à préparer", error.code);
  return "panne";
}

const schemaStatuts = z.array(schemaStatut.extend({ id: z.string() }));

/** `null` en cas d'échec. Un document que la personne ne peut pas lire n'y est pas. */
export async function lireStatuts(ids: string[]): Promise<Statuts | null> {
  if (ids.length === 0) return {};
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lire_statuts", { p_ids: ids });
  if (error) {
    noterEchecBase("lire_statuts", error.code);
    return null;
  }
  const lus = schemaStatuts.safeParse(data);
  if (!lus.success) return null;
  return Object.fromEntries(
    lus.data.map(({ id, statut, raison }) => [id, { statut, raison }]),
  );
}
