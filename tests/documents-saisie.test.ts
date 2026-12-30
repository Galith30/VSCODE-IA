import { describe, expect, it } from "vitest";

import { formaterMoment } from "@/lib/dates";
import { PAS, adresseBibliotheque, lireFiltres } from "@/lib/documents/filtres";
import {
  LONGUEUR_MAX_TEXTE,
  ajouterMotCle,
  validerDocument,
} from "@/lib/documents/saisie";

const CATEGORIE = "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11";
const saisie = {
  titre: "Relances",
  texte: "Première relance à J+35.",
  categorie: CATEGORIE,
  motsCles: ["relance"],
};
const erreurs = (changement: object) => {
  const resultat = validerDocument({ ...saisie, ...changement });
  return resultat.ok ? {} : resultat.erreurs;
};

describe("la saisie d'un document", () => {
  it("nettoie le titre et les fins de ligne, sans toucher au texte", () => {
    expect(
      validerDocument({ ...saisie, titre: "  Mes \n relances ", texte: " a\r\n\r\n\tb\0 " }),
    ).toMatchObject({ ok: true, donnees: { titre: "Mes relances", texte: " a\n\n\tb " } });
  });

  it("écrit la raison du refus sous chaque champ", () => {
    expect(erreurs({ titre: " ", texte: " \n ", categorie: "" })).toEqual({
      titre: "Indiquez un titre.",
      texte: "Le texte est vide. Collez le contenu à ajouter.",
      categorie: "Choisissez une catégorie.",
    });
    expect(erreurs({ titre: "a".repeat(151) }).titre).toContain("150");
  });

  it("accepte 500 000 caractères, pas un de plus", () => {
    expect(erreurs({ texte: "é".repeat(LONGUEUR_MAX_TEXTE) })).toEqual({});
    expect(erreurs({ texte: "é".repeat(LONGUEUR_MAX_TEXTE + 1) }).texte).toBe(
      "Ce document est trop long. Découpez-le en plusieurs documents.",
    );
  });

  it("refuse un sixième mot-clé et un mot-clé trop long", () => {
    expect(erreurs({ motsCles: ["a", "b", "c", "d", "e"] })).toEqual({});
    expect(erreurs({ motsCles: ["a", "b", "c", "d", "e", "f"] }).motsCles).toContain("5 mots-clés");
    expect(erreurs({ motsCles: ["a".repeat(31)] }).motsCles).toContain("30 caractères");
  });

  it("refuse une demande mal formée", () => {
    expect(validerDocument({}).ok).toBe(false);
    expect(validerDocument({ ...saisie, motsCles: "relance" }).ok).toBe(false);
  });
});

describe("les mots-clés tapés un par un", () => {
  it("ajoute le mot nettoyé, une seule fois", () => {
    expect(ajouterMotCle(["TVA"], "  client   Martin ")).toEqual({ mots: ["TVA", "client Martin"] });
    expect(ajouterMotCle(["TVA"], "tva")).toEqual({ mots: ["TVA"] });
    expect(ajouterMotCle(["TVA"], "  ")).toEqual({ mots: ["TVA"] });
  });

  it("refuse le sixième, mais pas un mot déjà présent", () => {
    const cinq = ["a", "b", "c", "d", "e"];
    expect(ajouterMotCle(cinq, "f").erreur).toContain("5 mots-clés");
    expect(ajouterMotCle(cinq, "A")).toEqual({ mots: cinq });
  });
});

describe("les filtres dans l'adresse", () => {
  it("relit ce qu'il écrit", () => {
    const filtres = { recherche: "congés payés", categorie: CATEGORIE, lesMiens: true, statut: "erreur" as const, nombre: 40 };
    const url = new URL(adresseBibliotheque(filtres), "http://localhost");
    expect(url.pathname).toBe("/bibliotheque");
    expect(lireFiltres(Object.fromEntries(url.searchParams))).toEqual(filtres);
    expect(adresseBibliotheque({ categorie: null, lesMiens: false, nombre: PAS })).toBe("/bibliotheque");
  });

  it.each([
    [{}, PAS],
    [{ nombre: "-5" }, PAS],
    [{ nombre: "abc" }, PAS],
    [{ nombre: "1e9" }, 1000],
    [{ nombre: ["40", "60"] }, PAS],
  ])("ignore une valeur étrange : %j", (parametres, nombre) => {
    expect(lireFiltres({ ...parametres, categorie: "' or 1=1", mes: "non", statut: "secret" })).toEqual({
      recherche: "",
      categorie: null,
      lesMiens: false,
      statut: null,
      nombre,
    });
  });
});

describe("la date d'un document, à l'heure de Paris", () => {
  // Il est 00 h 30 le 1er janvier à Paris.
  const maintenant = new Date("2026-12-31T23:30:00Z");
  it.each([
    ["2026-12-31T23:05:00Z", "aujourd'hui à 0 h 05"],
    ["2026-12-31T22:59:00Z", "hier"],
    ["2026-12-30T22:59:00Z", "30 déc. 2026"],
  ])("%s", (date, attendu) => {
    expect(formaterMoment(date, maintenant).replace("00 h", "0 h")).toBe(attendu);
  });
  it("ne répète pas l'année en cours", () => {
    expect(formaterMoment("2026-12-12T10:00:00Z", new Date("2026-12-26T10:00:00Z"))).toBe("12 déc.");
  });
});
