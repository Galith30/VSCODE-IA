import { z } from "zod";

import { SUIVIS_MAX, type ReponseStatuts } from "@/lib/documents/statut";
import { lireStatuts } from "@/lib/donnees/preparation";
import { lireProfil } from "@/lib/donnees/session";
import { vientDeNosPages } from "@/lib/origine";

const schemaDemande = z.object({ ids: z.array(z.uuid()).min(1).max(SUIVIS_MAX) });

async function repondre(ids: string[]): Promise<ReponseStatuts> {
  const { etat } = await lireProfil();
  if (etat === "panne") return { etat: "panne" };
  if (etat !== "connecte") return { etat: "session_expiree" };
  const statuts = await lireStatuts(ids);
  return statuts ? { etat: "lus", statuts } : { etat: "panne" };
}

/**
 * Le suivi d'une préparation, redemandé par l'écran. En POST : ouvrir une adresse compte
 * comme une activité pour le portier, et ce suivi repousserait la déconnexion.
 */
export async function POST(request: Request) {
  if (!vientDeNosPages(request)) return new Response(null, { status: 403 });
  const demande = schemaDemande.safeParse(await request.json().catch(() => null));
  if (!demande.success) return new Response(null, { status: 400 });
  return Response.json(await repondre(demande.data.ids), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
