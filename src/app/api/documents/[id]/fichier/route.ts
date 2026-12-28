import {
  preparerTelechargement,
  type ReponseTelechargement,
} from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";

async function repondre(id: string): Promise<ReponseTelechargement> {
  const { etat } = await lireProfil();
  if (etat === "panne") return { etat: "panne" };
  if (etat !== "connecte") return { etat: "session_expiree" };
  return preparerTelechargement(id);
}

/** Un lien de 60 secondes vers le fichier d'origine, ou le texte collé. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/documents/[id]/fichier">,
) {
  const { id } = await params;
  return Response.json(await repondre(id), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
