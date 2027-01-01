import "server-only";

import { z } from "zod";

import type { PassageTrouve } from "@/lib/ia/consigne";
import { PASSAGES_PAR_QUESTION, SEUIL_RESSEMBLANCE } from "@/lib/ia/reglages";
import { createClient } from "@/lib/supabase/server";

import { noterEchecBase } from "./journal";

// Tout passe par la session de la personne : ses droits s'appliquent, et la clé secrète ne
// touche jamais à une conversation.

const schemaPassages = z.array(
  z.object({ document: z.string(), titre: z.string(), texte: z.string() }),
);

/** Les passages partagés les plus proches de la question. `null` en cas d'échec. */
export async function trouverPassages(vecteur: number[]): Promise<PassageTrouve[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("trouver_passages", {
    p_vecteur: JSON.stringify(vecteur),
    p_seuil: SEUIL_RESSEMBLANCE,
    p_nombre: PASSAGES_PAR_QUESTION,
  });
  if (error) {
    noterEchecBase("trouver_passages", error.code);
    return null;
  }
  return schemaPassages.safeParse(data).data ?? null;
}

/**
 * Garde la question et sa réponse. `numero` est celui de la question comptée. Un échec est
 * noté, sans texte : la réponse, déjà à l'écran, y reste.
 */
export async function enregistrerEchange(
  numero: string,
  question: string,
  reponse: { texte: string; etat: "complete" | "introuvable"; utilises: PassageTrouve[] },
) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("enregistrer_echange", {
    p_numero: numero,
    p_question: question,
    p_reponse: reponse.texte.replaceAll("\0", "").toWellFormed(),
    p_etat: reponse.etat,
    p_sources: reponse.utilises.map(({ document, texte }) => ({ document, texte })),
  });
  if (error) noterEchecBase("enregistrer_echange", error.code);
}
