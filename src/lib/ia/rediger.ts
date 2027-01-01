import "server-only";

import { noterEchecIA } from "@/lib/donnees/journal";

import { CONSIGNE, FORMAT_REPONSE, composerDemande, type PassageTrouve } from "./consigne";
import { estimerTokens } from "./decouper";
import { ecrireReponse } from "./gemini";
import { creerLecture, type Lecture } from "./lecture";
import { REDACTION, coutRedaction } from "./reglages";

/** Le maximum que peut coûter une rédaction, à réserver avant de l'envoyer. */
export function estimerRedaction(question: string, passages: PassageTrouve[]) {
  const lus = estimerTokens(
    CONSIGNE + JSON.stringify(FORMAT_REPONSE) + composerDemande(question, passages),
  );
  return {
    tokens: lus + REDACTION.tokensEcrits,
    cout: coutRedaction(lus, REDACTION.tokensEcrits),
  };
}

export type Redaction = {
  resultat:
    | Exclude<Lecture, { etat: "illisible" }>
    | { etat: "trop_de_demandes" | "indisponible" };
  /** Le coût réel. Vides : Google ne l'a pas dit, la réserve reste comptée. */
  tokens: number | null;
  cout: number | null;
};

/**
 * Fait répondre l'IA avec ces passages seulement. `surTexte` reçoit le texte au fur et à
 * mesure, à partir du moment où les sources sont vérifiées. Le script de contrôle appelle
 * cette même fonction.
 */
export async function rediger(
  question: string,
  passages: PassageTrouve[],
  surTexte: (texte: string) => void,
): Promise<Redaction> {
  const lecture = creerLecture(passages, surTexte);
  let commencee = false;
  const reponse = await ecrireReponse(composerDemande(question, passages), (morceau) => {
    commencee = true;
    lecture.ajouter(morceau);
  });
  const { usage } = reponse;
  const compte = {
    tokens: usage && usage.lus + usage.ecrits,
    cout: usage && coutRedaction(usage.lus, usage.ecrits),
  };
  if (reponse.etat !== "recue") {
    // Arrêtée en route : ce qui est déjà écrit est compté, la réserve reste.
    const gratuit = !commencee && (reponse.etat === "trop_de_demandes" || reponse.refuse);
    return {
      resultat: { etat: reponse.etat },
      ...compte,
      ...(gratuit && { cout: 0 }),
    };
  }
  const lue = lecture.finir();
  if (lue.etat === "illisible") {
    noterEchecIA("format non suivi");
    return { resultat: { etat: "indisponible" }, ...compte };
  }
  return { resultat: lue, ...compte };
}
