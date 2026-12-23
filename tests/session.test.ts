import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
} from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { choisirPrenom, initiales } from "@/lib/comptes/profil";
import { estUnePanne, nomsCookiesDeSession } from "@/lib/supabase/session";

describe("estUnePanne", () => {
  it("reconnaît une panne, qui ne ferme pas la session", () => {
    expect(estUnePanne(new AuthRetryableFetchError("réseau coupé", 0))).toBe(true);
    expect(estUnePanne(new AuthApiError("trop de demandes", 429, undefined))).toBe(true);
    expect(estUnePanne(new TypeError("fetch failed"))).toBe(true);
  });

  it("reconnaît une session fermée ou un compte supprimé", () => {
    expect(estUnePanne(new AuthSessionMissingError())).toBe(false);
    expect(estUnePanne(new AuthApiError("compte supprimé", 403, "user_not_found"))).toBe(false);
  });
});

it("retrouve les cookies de session, même en morceaux", () => {
  const cookies = [
    { name: "sb-abc-auth-token.0" },
    { name: "sb-abc-auth-token.1" },
    { name: "sb-abc-auth-token-code-verifier" },
    { name: "autre" },
  ];
  expect(nomsCookiesDeSession(cookies)).toEqual([
    "sb-abc-auth-token.0",
    "sb-abc-auth-token.1",
  ]);
});

describe("nom affiché", () => {
  it.each([
    ["Karim Benali", "Karim", "KB"],
    ["Léa", "Léa", "L"],
    ["Marie de La Tour", "Marie", "MT"],
    ["élodie durand", "élodie", "ÉD"],
  ])("%s", (nom, attenduPrenom, attenduInitiales) => {
    expect(choisirPrenom(undefined, nom)).toBe(attenduPrenom);
    expect(initiales(nom)).toBe(attenduInitiales);
  });

  it("garde un prénom en deux mots saisi à l'inscription", () => {
    expect(choisirPrenom("Marie Anne", "Marie Anne Durand")).toBe("Marie Anne");
  });
});
