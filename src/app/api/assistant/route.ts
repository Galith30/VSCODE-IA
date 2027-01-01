import { z } from "zod";

import { QUESTION_MAX, nettoyerQuestion, type Evenement } from "@/lib/assistant/echange";
import { lireProfil } from "@/lib/donnees/session";
import { repondre } from "@/lib/ia/repondre";
import { vientDeNosPages } from "@/lib/origine";

const schemaDemande = z.object({ question: z.string() });

/** Un événement par ligne. « no-transform » : rien ne retient le texte en route. */
const ENTETES = {
  "Content-Type": "application/x-ndjson; charset=utf-8",
  "Cache-Control": "private, no-store, no-transform",
  "X-Accel-Buffering": "no",
  "X-Content-Type-Options": "nosniff",
};
const enLigne = (evenement: Evenement) => `${JSON.stringify(evenement)}\n`;

/**
 * Une question, et sa réponse au fil de l'eau (AD-11). La route peut être appelée sans
 * passer par l'écran : l'origine, la session et la question sont revérifiées.
 */
export async function POST(request: Request) {
  if (!vientDeNosPages(request)) return new Response(null, { status: 403 });
  const refuser = (code: Extract<Evenement, { type: "erreur" }>["code"]) =>
    new Response(enLigne({ type: "erreur", code }), { headers: ENTETES });

  const connexion = await lireProfil();
  if (connexion.etat === "panne") return refuser("IA_INDISPONIBLE");
  if (connexion.etat !== "connecte") return refuser("SESSION_EXPIREE");

  const demande = schemaDemande.safeParse(await request.json().catch(() => null));
  if (!demande.success) return new Response(null, { status: 400 });
  const question = nettoyerQuestion(demande.data.question);
  if (!question || question.length > QUESTION_MAX) return refuser("QUESTION_REFUSEE");

  const { id } = connexion.profil;
  const encodeur = new TextEncoder();
  let parti = false;
  const flux = new ReadableStream<Uint8Array>({
    async start(sortie) {
      // La page fermée, la réponse se termine quand même : elle est comptée et gardée.
      const envoyer = (evenement: Evenement) => {
        if (!parti) sortie.enqueue(encodeur.encode(enLigne(evenement)));
      };
      envoyer({ type: "debut" });
      try {
        await repondre(question, id, envoyer);
      } catch {
        // Une erreur imprévue peut contenir la question : elle n'est pas écrite.
        console.error("IA : une réponse s'est arrêtée (erreur imprévue).");
        envoyer({ type: "erreur", code: "IA_INDISPONIBLE" });
      }
      if (!parti) sortie.close();
    },
    cancel() {
      parti = true;
    },
  });
  return new Response(flux, { headers: ENTETES });
}
