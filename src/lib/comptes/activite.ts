import "server-only";

import { timingSafeEqual } from "node:crypto";

import { melangerAuSecret } from "@/lib/espace/preuve";

import { DUREE_CONNEXION } from "./duree-connexion";

// Un navigateur peut garder la connexion après sa fermeture, s'il est réglé pour
// rouvrir ses onglets. Le serveur retient donc lui-même la dernière activité,
// dans un cookie signé : la page ne peut ni le lire, ni le modifier.

export const COOKIE_ACTIVITE = "nexamind-activite";
export const OPTIONS_ACTIVITE = {
  path: "/",
  sameSite: "lax",
  httpOnly: true,
} as const;

const signer = (contenu: string) => melangerAuSecret(`activite:${contenu}`);

/** `session` : le repère ne vaut que pour cette connexion. */
export function creerActivite(session: string, quand = Date.now()): string {
  const contenu = `${quand}.${session}`;
  return `${contenu}.${signer(contenu)}`;
}

/** Rend `null` si le repère manque, ou n'a pas été signé par ce serveur. */
export function lireActivite(
  repere: string | undefined,
):
  | { etat: "active"; session: string; secondes: number }
  | { etat: "expiree" }
  | null {
  const [quand, session, signature, reste] = repere?.split(".") ?? [];
  if (!quand || !session || !signature || reste !== undefined) return null;
  try {
    const attendue = Buffer.from(signer(`${quand}.${session}`));
    const recue = Buffer.from(signature);
    if (attendue.length !== recue.length) return null;
    if (!timingSafeEqual(attendue, recue)) return null;
  } catch {
    // Le secret manque dans les réglages du serveur.
    return null;
  }
  const secondes = Math.ceil(
    DUREE_CONNEXION - (Date.now() - Number(quand)) / 1000,
  );
  return secondes > 0
    ? { etat: "active", session, secondes }
    : { etat: "expiree" };
}

/** Le numéro de la session, lu dans le jeton que Supabase vient de donner. */
export function sessionDuJeton(jeton: string): string {
  const contenu = Buffer.from(jeton.split(".")[1] ?? "", "base64url");
  return String(JSON.parse(contenu.toString("utf8")).session_id ?? "");
}
