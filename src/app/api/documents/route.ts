import {
  MESSAGE_CATEGORIE,
  validerDocument,
  type ReponseAjout,
} from "@/lib/documents/saisie";
import { ajouterDocument } from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";
import { vientDeNosPages } from "@/lib/origine";

// Une route, et non une action serveur : Next.js limite une action à 1 Mo, et un
// texte de 500 000 caractères peut dépasser.

/** La route peut être appelée sans passer par l'écran : tout est revérifié. */
async function repondre(saisie: unknown): Promise<ReponseAjout> {
  const { etat } = await lireProfil();
  if (etat === "panne") return { etat: "panne" };
  if (etat !== "connecte") return { etat: "session_expiree" };

  const lue = validerDocument(saisie);
  if (!lue.ok) return { etat: "refuse", erreurs: lue.erreurs };

  const resultat = await ajouterDocument(lue.donnees);
  if (resultat === "ERREUR_INTERNE") return { etat: "panne" };
  if (resultat === "CATEGORIE_REFUSEE") {
    return { etat: "refuse", erreurs: { categorie: MESSAGE_CATEGORIE } };
  }
  return { etat: "ajoute", id: resultat.id };
}

export async function POST(request: Request) {
  if (!vientDeNosPages(request)) return new Response(null, { status: 403 });
  const saisie: unknown = await request.json().catch(() => null);
  if (typeof saisie !== "object" || saisie === null) {
    return new Response(null, { status: 400 });
  }
  return Response.json(await repondre(saisie), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
