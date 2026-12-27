import { lireDocument, type ReponseLecture } from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";

async function repondre(id: string): Promise<ReponseLecture> {
  const { etat } = await lireProfil();
  if (etat === "panne") return { etat: "panne" };
  if (etat !== "connecte") return { etat: "session_expiree" };
  return lireDocument(id);
}

/** Le document complet, pour le volet de lecture. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/documents/[id]">,
) {
  const { id } = await params;
  return Response.json(await repondre(id), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
