import "server-only";

import { createHmac } from "node:crypto";

const LONGUEUR_MIN_SECRET = 32;

/** Mélange un texte au secret du serveur : le résultat ne permet pas de le retrouver. */
export function melangerAuSecret(texte: string): string {
  const secret = process.env.SECRET_CODES_ESPACE ?? "";
  if (secret.length < LONGUEUR_MIN_SECRET) {
    throw new Error(
      `SECRET_CODES_ESPACE manque dans .env.local, ou fait moins de ${LONGUEUR_MIN_SECRET} caractères.`,
    );
  }
  return createHmac("sha256", secret).update(texte).digest("hex");
}

/**
 * Mélange le code à un secret que seul notre serveur connaît (AD-4).
 *
 * La base reçoit cette preuve, jamais le code. Sans le secret, une base volée ne
 * permet pas d'essayer le million de codes possibles, et un navigateur ne peut
 * pas fabriquer de preuve. L'identifiant du compte évite que deux personnes au
 * même code aient la même preuve.
 *
 * Changer le secret rend tous les codes existants inutilisables.
 */
export function calculerPreuve(idCompte: string, code: string): string {
  return melangerAuSecret(`${idCompte}:${code}`);
}
