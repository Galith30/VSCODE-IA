import { MESSAGE_CATEGORIE, validerDocument } from "@/lib/documents/saisie";
import { ajouterDocument } from "@/lib/donnees/documents";
import { preparerApresReponse } from "@/lib/ia/preparer";

import { recevoirDocument } from "./recevoir";

export async function POST(request: Request) {
  return recevoirDocument(request, validerDocument, async (saisie, recu) => {
    const resultat = await ajouterDocument(saisie, recu);
    if (resultat === "ERREUR_INTERNE") return { etat: "panne" };
    if (resultat === "VERROUILLE") return { etat: "verrouille" };
    if (resultat === "CATEGORIE_REFUSEE") {
      return { etat: "refuse", erreurs: { categorie: MESSAGE_CATEGORIE } };
    }
    preparerApresReponse(resultat.id);
    return { etat: "ajoute", id: resultat.id };
  });
}
