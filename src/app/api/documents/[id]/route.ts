import {
  MESSAGE_CATEGORIE,
  validerDocument,
  validerModification,
} from "@/lib/documents/saisie";
import {
  lireDocument,
  modifierDocument,
  type ReponseLecture,
} from "@/lib/donnees/documents";
import { lireProfil } from "@/lib/donnees/session";
import { preparerApresReponse } from "@/lib/ia/preparer";

import { recevoirDocument } from "../recevoir";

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

/** Modifier son document. Avec un nouveau fichier, son texte est obligatoire. */
export async function PUT(
  request: Request,
  { params }: RouteContext<"/api/documents/[id]">,
) {
  const { id } = await params;
  return recevoirDocument(
    request,
    (saisie, avecFichier) =>
      avecFichier ? validerDocument(saisie) : validerModification(saisie),
    async (saisie, recu) => {
      switch (await modifierDocument(id, saisie, recu)) {
        case "MODIFIE":
          // Sans effet si le titre et le texte n'ont pas changé : la base le sait.
          preparerApresReponse(id);
          return { etat: "modifie" };
        case "INTROUVABLE":
          return { etat: "introuvable" };
        case "VERROUILLE":
          return { etat: "verrouille" };
        case "CATEGORIE_REFUSEE":
          return { etat: "refuse", erreurs: { categorie: MESSAGE_CATEGORIE } };
        case "ERREUR_INTERNE":
          return { etat: "panne" };
      }
    },
  );
}
