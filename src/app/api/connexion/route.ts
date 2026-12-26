import { cookies } from "next/headers";

import {
  COOKIE_ACTIVITE,
  OPTIONS_ACTIVITE,
  creerActivite,
  lireActivite,
} from "@/lib/comptes/activite";
import {
  DUREE_CONNEXION,
  type ReponseConnexion,
} from "@/lib/comptes/duree-connexion";
import { vientDeNosPages } from "@/lib/origine";
import { nomsCookiesDeSession } from "@/lib/supabase/session";

/** « lire » donne le temps restant ; « activite » redonne 30 minutes. */
export async function POST(request: Request) {
  if (!vientDeNosPages(request)) return new Response(null, { status: 403 });
  const demande: unknown = await request.json().catch(() => null);
  const action = (demande as { action?: unknown } | null)?.action;

  const magasin = await cookies();
  const connecte = nomsCookiesDeSession(magasin.getAll()).length > 0;
  const activite = lireActivite(magasin.get(COOKIE_ACTIVITE)?.value);

  let reponse: ReponseConnexion = { etat: "expiree" };
  if (connecte && activite?.etat === "active") {
    reponse = { etat: "active", secondes: activite.secondes };
    if (action === "activite") {
      const repere = creerActivite(activite.session);
      magasin.set(COOKIE_ACTIVITE, repere, OPTIONS_ACTIVITE);
      reponse.secondes = DUREE_CONNEXION;
    }
  }
  return Response.json(reponse, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
