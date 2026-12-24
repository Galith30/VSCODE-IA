import { afterEach, describe, expect, it, vi } from "vitest";

import {
  CASES_VIDES,
  codeComplet,
  codeTermine,
  estUnCode,
  saisirChiffres,
} from "@/lib/espace/code";
import {
  doitSignaler,
  etatApresEchec,
  formaterRebours,
  lireAffichage,
  lireReponseCode,
  lireReponseEtat,
  secondesRestantes,
  suiteDuMinuteur,
} from "@/lib/espace/etat";
import { formaterJour } from "@/lib/dates";
import { calculerPreuve } from "@/lib/espace/preuve";

vi.mock("server-only", () => ({}));

describe("les cases du code", () => {
  const remplies = ["1", "2", "3", "", "", ""];

  it("avance d'une case à chaque chiffre", () => {
    expect(saisirChiffres(CASES_VIDES, 0, "4")).toEqual({
      cases: ["4", "", "", "", "", ""],
      focus: 1,
    });
  });

  it.each(["482913", " 48 29-13 "])("remplit les 6 cases en collant « %s »", (texte) => {
    const { cases, focus } = saisirChiffres(remplies, 4, texte);
    expect(codeComplet(cases)).toBe("482913");
    expect(focus).toBe(5);
  });

  it("remplace le chiffre d'une case déjà remplie, avant ou après lui", () => {
    expect(saisirChiffres(remplies, 1, "27").cases[1]).toBe("7");
    expect(saisirChiffres(remplies, 1, "72").cases[1]).toBe("7");
    expect(saisirChiffres(remplies, 1, "22").cases[1]).toBe("2");
  });

  it("ignore une lettre et efface une case vidée", () => {
    expect(saisirChiffres(remplies, 3, "a")).toEqual({ cases: remplies, focus: 3 });
    expect(saisirChiffres(remplies, 2, "").cases).toEqual(["1", "2", "", "", "", ""]);
  });

  it("ne déborde pas de la dernière case", () => {
    expect(saisirChiffres(remplies, 5, "789").cases).toEqual(["1", "2", "3", "", "", "7"]);
  });
});

it.each([
  ["482913", true],
  ["48291", false],
  ["4829131", false],
  ["48291a", false],
  [482913, false],
  [null, false],
])("estUnCode(%s) : %s", (valeur, attendu) => {
  expect(estUnCode(valeur)).toBe(attendu);
});

describe("les réponses de la base", () => {
  it("lit chaque état connu", () => {
    expect(lireReponseEtat({ etat: "a_creer" })).toEqual({ etat: "a_creer" });
    expect(lireReponseEtat({ etat: "ouvert", secondes: 899 })).toEqual({
      etat: "ouvert",
      secondes: 899,
    });
    expect(lireReponseCode({ etat: "code_faux", essais_restants: 4 })).toEqual({
      etat: "code_faux",
      essais_restants: 4,
    });
  });

  it.each([null, undefined, {}, { etat: "ouvert" }, { etat: "autre" }])(
    "n'ouvre rien sur une réponse inattendue : %j",
    (donnees) => {
      expect(lireReponseEtat(donnees)).toEqual({ etat: "panne" });
      expect(lireReponseCode(donnees)).toEqual({ etat: "panne" });
    },
  );
});

it("ne termine un code qu'une fois, même si on le corrige ensuite", () => {
  const presque = ["4", "8", "2", "9", "1", ""];
  const complet = ["4", "8", "2", "9", "1", "3"];
  expect(codeTermine(CASES_VIDES, presque)).toBeNull();
  expect(codeTermine(presque, complet)).toBe("482913");
  expect(codeTermine(complet, ["7", "8", "2", "9", "1", "3"])).toBeNull();
});

describe("ce que l'écran montre", () => {
  it.each([
    [{ etat: "ouvert", secondes: 61 }, "ouvert", false],
    [{ etat: "ouvert", secondes: 60 }, "ouvert", true],
    [{ etat: "ouvert", secondes: 0 }, "verrouille", false],
    [{ etat: "bloque", secondes: 30 }, "bloque", false],
    [{ etat: "verrouille" }, "verrouille", false],
  ] as const)("après la réponse %o", (reponse, etat, avertir) => {
    expect(lireAffichage(reponse)).toMatchObject({ etat, avertir });
  });

  it.each([
    ["ouvert", 61, "continuer"],
    ["ouvert", 60, "avertir"],
    ["ouvert", 1, "avertir"],
    ["ouvert", 0, "fin"],
    ["bloque", 30, "continuer"],
    ["bloque", 0, "fin"],
  ] as const)("%s, avec %i secondes restantes", (etat, reste, suite) => {
    expect(suiteDuMinuteur(etat, reste)).toBe(suite);
  });

  it("compte les secondes, sans passer sous zéro", () => {
    expect(secondesRestantes(10_000, 9_001)).toBe(1);
    expect(secondesRestantes(10_000, 10_000)).toBe(0);
    expect(secondesRestantes(10_000, 90_000)).toBe(0);
  });

  it("reste ouvert si « Verrouiller » échoue, mais jamais après l'heure", () => {
    expect(etatApresEchec(10_000, 9_999)).toBe("ouvert");
    expect(etatApresEchec(10_000, 10_000)).toBe("verrouille");
  });

  it("signale l'activité une fois par minute au plus, et jamais trop tard", () => {
    expect(doitSignaler(159_999, 100_000, 900_000)).toBe(false);
    expect(doitSignaler(160_000, 100_000, 900_000)).toBe(true);
    expect(doitSignaler(900_000, 100_000, 900_000)).toBe(false);
  });
});

it("donne la date d'inscription à l'heure de Paris", () => {
  // Sur un ordinateur réglé sur UTC ou sur New York, ces dates seraient fausses.
  expect(formaterJour("2026-12-23T23:30:00Z")).toBe("24 déc. 2026");
  // Et sur un ordinateur réglé sur Tokyo, celle-ci.
  expect(formaterJour("2026-12-23T22:30:00Z")).toBe("23 déc. 2026");
});

it("affiche le compte à rebours", () => {
  expect(formaterRebours(899)).toBe("14:59");
  expect(formaterRebours(60)).toBe("01:00");
  expect(formaterRebours(5)).toBe("00:05");
});

describe("la preuve envoyée à la base", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("dépend du code, du compte et du secret, sans les montrer", () => {
    vi.stubEnv("SECRET_CODES_ESPACE", "a".repeat(32));
    const preuve = calculerPreuve("compte-1", "482913");
    expect(preuve).toMatch(/^[0-9a-f]{64}$/);
    expect(preuve).not.toContain("482913");
    expect(calculerPreuve("compte-1", "482913")).toBe(preuve);
    expect(calculerPreuve("compte-2", "482913")).not.toBe(preuve);
    expect(calculerPreuve("compte-1", "482914")).not.toBe(preuve);
    vi.stubEnv("SECRET_CODES_ESPACE", "b".repeat(32));
    expect(calculerPreuve("compte-1", "482913")).not.toBe(preuve);
  });

  it.each(["", "trop-court"])("refuse un secret absent ou trop court", (secret) => {
    vi.stubEnv("SECRET_CODES_ESPACE", secret);
    expect(() => calculerPreuve("compte-1", "482913")).toThrow("SECRET_CODES_ESPACE");
  });
});
