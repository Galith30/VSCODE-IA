import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

import { melangerAuSecret } from "@/lib/espace/preuve";

// Un lien ne sert qu'une fois, et Supabase ne compare le nouveau mot de passe à
// l'ancien qu'après l'avoir consommé. Pour ne pas redemander un lien, le serveur
// remet à la page un jeton de reprise : l'accès ouvert par le lien, chiffré.
// La page ne peut ni le lire, ni le modifier, ni s'en servir ailleurs.

const DUREE = 10 * 60_000;

const cle = () =>
  Buffer.from(melangerAuSecret("reprise-mot-de-passe"), "hex");

/**
 * `lien` : le jeton de l'e-mail, sans lequel la reprise ne s'ouvre pas.
 * `fin` : à redonner pour une reprise suivante, qui ne prolonge pas la première.
 */
export function creerReprise(
  lien: string,
  acces: string,
  fin = Date.now() + DUREE,
): string {
  const depart = randomBytes(12);
  const chiffre = createCipheriv("aes-256-gcm", cle(), depart);
  chiffre.setAAD(Buffer.from(lien));
  const contenu = Buffer.concat([
    chiffre.update(JSON.stringify({ acces, fin }), "utf8"),
    chiffre.final(),
  ]);
  return Buffer.concat([depart, chiffre.getAuthTag(), contenu]).toString(
    "base64url",
  );
}

/** Rend l'accès et sa fin, ou `null` si la reprise est fausse, périmée ou d'un autre lien. */
export function lireReprise(
  lien: string,
  reprise: string,
): { acces: string; fin: number } | null {
  try {
    const octets = Buffer.from(reprise, "base64url");
    const dechiffre = createDecipheriv(
      "aes-256-gcm",
      cle(),
      octets.subarray(0, 12),
      { authTagLength: 16 },
    );
    dechiffre.setAAD(Buffer.from(lien));
    dechiffre.setAuthTag(octets.subarray(12, 28));
    const { acces, fin } = JSON.parse(
      Buffer.concat([
        dechiffre.update(octets.subarray(28)),
        dechiffre.final(),
      ]).toString("utf8"),
    );
    return Date.now() < fin ? { acces, fin } : null;
  } catch {
    return null;
  }
}
