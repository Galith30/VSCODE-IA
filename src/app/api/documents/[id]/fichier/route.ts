import { creerLienPdf, type ReponsePdf } from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";

async function repondre(id: string): Promise<ReponsePdf> {
  const { etat } = await lireProfil();
  if (etat === "panne") return { etat: "panne" };
  if (etat !== "connecte") return { etat: "session_expiree" };
  return creerLienPdf(id);
}

/** Un lien de 60 secondes vers le PDF d'origine. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/documents/[id]/fichier">,
) {
  const { id } = await params;
  return Response.json(await repondre(id), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
