import {
  creerEspace,
  lireEspace,
  ouvrirEspace,
  signalerActivite,
  verrouillerEspace,
} from "@/lib/donnees/espace";
import { estUnCode } from "@/lib/espace/code";
import type { ReponseCode, ReponseEtat } from "@/lib/espace/etat";
import { vientDeNosPages } from "@/lib/origine";

// Une route, et non des actions serveur : Next fait passer les actions une par
// une, sans pouvoir en abandonner une. Un serveur muet bloquerait la suite.

/** La route peut être appelée sans passer par l'écran : tout est revérifié. */
async function repondre(
  demande: Record<string, unknown>,
  signal: AbortSignal,
): Promise<ReponseCode | ReponseEtat> {
  const { action, code } = demande;
  switch (action) {
    case "lire":
      return lireEspace(signal);
    case "verrouiller":
      return verrouillerEspace(signal);
    case "signaler":
      return signalerActivite(signal);
    case "ouvrir":
      return estUnCode(code) ? ouvrirEspace(code, signal) : { etat: "panne" };
    case "creer":
      return estUnCode(code) &&
        code === demande.confirmation &&
        demande.compris === true
        ? creerEspace(code, signal)
        : { etat: "panne" };
    default:
      return { etat: "panne" };
  }
}

export async function POST(request: Request) {
  if (!vientDeNosPages(request)) return new Response(null, { status: 403 });

  const demande: unknown = await request.json().catch(() => null);
  if (typeof demande !== "object" || demande === null) {
    return new Response(null, { status: 400 });
  }
  return Response.json(
    await repondre(demande as Record<string, unknown>, request.signal),
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
