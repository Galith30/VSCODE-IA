import type { Evenement } from "@/lib/assistant/echange";

/** Un peu plus que les 30 secondes du serveur : au-delà, le réseau est coupé. */
const DELAI = 40_000;
const PANNE: Evenement = { type: "erreur", code: "IA_INDISPONIBLE" };

/**
 * Pose la question et transmet chaque événement, dans l'ordre. Le dernier est toujours
 * « fin » ou « erreur », même si la connexion se coupe ; rien n'arrive après lui.
 */
export async function demander(
  question: string,
  recevoir: (evenement: Evenement) => void,
): Promise<void> {
  try {
    const reponse = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
      signal: AbortSignal.timeout(DELAI),
    });
    if (!reponse.ok || !reponse.body) return recevoir(PANNE);
    const lecteur = reponse.body.pipeThrough(new TextDecoderStream()).getReader();
    let attente = "";
    while (true) {
      const { done, value } = await lecteur.read();
      if (done) return recevoir(PANNE);
      const lignes = (attente + value).split("\n");
      // La dernière ligne n'est peut-être pas entière.
      attente = lignes.pop()!;
      for (const ligne of lignes) {
        const evenement: Evenement = JSON.parse(ligne);
        recevoir(evenement);
        if (evenement.type === "fin" || evenement.type === "erreur") return;
      }
    }
  } catch {
    recevoir(PANNE);
  }
}
