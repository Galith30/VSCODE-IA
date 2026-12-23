import { describe, expect, it } from "vitest";

import { adresseConnexion, adresseInterne } from "@/lib/adresses";

describe("adresseInterne", () => {
  it.each(["/", "/?essai=1", "/documents/42?onglet=a#bas"])(
    "garde l'adresse interne %s",
    (adresse) => {
      expect(adresseInterne(adresse)).toBe(adresse);
    },
  );

  it.each([
    "https://exemple.com",
    "//exemple.com",
    "/\\exemple.com",
    "\\\\exemple.com",
    "/\t/exemple.com",
    "/.//exemple.com",
    "/a/..//exemple.com",
    "javascript:alert(1)",
    "exemple.com",
    "",
    undefined,
    null,
    ["/", "//exemple.com"],
  ])("remplace %j par l'accueil", (adresse) => {
    expect(adresseInterne(adresse)).toBe("/");
  });
});

describe("adresseConnexion", () => {
  it("n'ajoute rien pour l'accueil", () => {
    expect(adresseConnexion({ retour: "/" })).toBe("/connexion");
  });

  it("garde la page demandée, avec ses paramètres", () => {
    const adresse = new URL(
      adresseConnexion({ message: "session-expiree", retour: "/a?b=1&c=2" }),
      "http://localhost",
    );
    expect(adresse.searchParams.get("message")).toBe("session-expiree");
    expect(adresse.searchParams.get("retour")).toBe("/a?b=1&c=2");
  });

  it("oublie un autre site", () => {
    expect(adresseConnexion({ retour: "//exemple.com" })).toBe("/connexion");
  });
});
