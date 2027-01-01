import { expect, it } from "vitest";

import { decouper, estimerTokens } from "@/lib/ia/decouper";
import {
  EMBEDDINGS,
  PLAFOND_PAR_JOUR,
  PREPARATIONS_PAR_JOUR,
  QUESTIONS_PAR_JOUR,
  RECHERCHES_PAR_JOUR,
  REDACTION,
  REPETITION,
  TAILLE_PASSAGE,
  TOKENS_PAR_ENVOI,
} from "@/lib/ia/reglages";

// Échoue tant qu'une limite est abaissée pour un essai : à remettre avant le commit.
it("les vraies limites sont en place", () => {
  expect(PREPARATIONS_PAR_JOUR).toBe(30);
  expect(RECHERCHES_PAR_JOUR).toBe(100);
  expect(QUESTIONS_PAR_JOUR).toBe(30);
  expect(PLAFOND_PAR_JOUR).toBe(1);
  expect(REDACTION).toEqual({
    modele: "gemini-3.5-flash-lite", prixLecture: 0.3, prixEcriture: 2.5, tokensEcrits: 1_500,
    demandesParMinute: 15, tokensParMinute: 250_000, demandesParJour: 500,
  });
  expect(EMBEDDINGS).toEqual({
    modele: "gemini-embedding-2", dimensions: 768, prix: 0.2,
    demandesParMinute: 100, tokensParMinute: 30_000, demandesParJour: 1_000,
  });
});

const phrase = (n: number) => `Phrase ${n} sur la facturation des clients indépendants.`;
const long = Array.from({ length: 400 }, (_, n) => phrase(n) + (n % 5 === 4 ? "\n\n" : " ")).join("");

it("un texte court reste entier, sans ses espaces autour", () => {
  expect(decouper("  Bonjour à tous.\n")).toEqual(["Bonjour à tous."]);
  expect(decouper(" \n ")).toEqual([]);
});

it("un long texte est coupé entre deux paragraphes, sans rien perdre", () => {
  const passages = decouper(long);
  expect(passages.length).toBeGreaterThan(10);
  for (const passage of passages) expect(passage.length).toBeLessThanOrEqual(TAILLE_PASSAGE);
  for (let n = 0; n < 400; n++) expect(passages.some((p) => p.includes(phrase(n)))).toBe(true);
  expect(passages.slice(0, -1).every((p) => p.endsWith("."))).toBe(true);
  // La fin d'un passage est reprise au début du suivant.
  passages.slice(1).forEach((p, i) => expect(passages[i]).toContain(p.slice(0, 60)));
});

it("sans aucun espace, le découpage avance et ne coupe pas un emoji", () => {
  for (const texte of ["x".repeat(500_000), "a" + "😀".repeat(5_000)]) {
    const passages = decouper(texte);
    expect(passages.length).toBeLessThan((texte.length / (TAILLE_PASSAGE - REPETITION - 2)) + 2);
    for (const passage of passages) {
      expect(passage.length).toBeLessThanOrEqual(TAILLE_PASSAGE);
      expect(passage.isWellFormed()).toBe(true);
    }
  }
});

it("les tokens sont comptés large, et un passage tient toujours dans un envoi", () => {
  expect(estimerTokens("abc")).toBe(1);
  expect(estimerTokens("2026")).toBe(4);
  expect(estimerTokens("漢字")).toBe(4);
  expect(estimerTokens("漢".repeat(TAILLE_PASSAGE + 150))).toBeLessThan(TOKENS_PAR_ENVOI);
});
