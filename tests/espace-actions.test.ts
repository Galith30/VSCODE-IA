import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  creerMonEspace,
  lireMonEspace,
  ouvrirMonEspace,
  signalerMonActivite,
  verrouillerMonEspace,
} from "@/app/(application)/actions";
import { listerUtilisateurs } from "@/lib/donnees/utilisateurs";

const { rpc, lireProfil } = vi.hoisted(() => ({
  rpc: vi.fn(),
  lireProfil: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("@/lib/donnees/session", () => ({ lireProfil }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc }) }));

const connecte = { etat: "connecte", profil: { id: "compte-1" } };

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SECRET_CODES_ESPACE", "a".repeat(32));
  lireProfil.mockResolvedValue(connecte);
});

it("envoie une preuve à la base, jamais le code", async () => {
  rpc.mockResolvedValue({ data: { etat: "ouvert", secondes: 899 }, error: null });
  expect(await ouvrirMonEspace("482913")).toEqual({ etat: "ouvert", secondes: 899 });
  expect(rpc).toHaveBeenCalledWith("ouvrir_espace", {
    preuve: expect.stringMatching(/^[0-9a-f]{64}$/),
  });
});

it.each([
  ["lireMonEspace", () => lireMonEspace(), "etat_espace"],
  ["verrouillerMonEspace", () => verrouillerMonEspace(), "verrouiller_espace"],
  ["signalerMonActivite", () => signalerMonActivite(), "signaler_activite"],
])("%s appelle sa fonction, et rend sa réponse", async (_nom, action, fonction) => {
  rpc.mockResolvedValue({ data: { etat: "verrouille" }, error: null });
  expect(await action()).toEqual({ etat: "verrouille" });
  expect(rpc.mock.calls).toEqual([[fonction]]);
});

it("crée l'espace avec une preuve, jamais avec le code", async () => {
  rpc.mockResolvedValue({ data: { etat: "ouvert", secondes: 900 }, error: null });
  expect(await creerMonEspace("482913", "482913", true)).toEqual({ etat: "ouvert", secondes: 900 });
  expect(rpc).toHaveBeenCalledWith("creer_espace", {
    preuve: expect.stringMatching(/^[0-9a-f]{64}$/),
  });
});

it("dit que l'espace existe déjà", async () => {
  rpc.mockResolvedValue({ data: { etat: "existe_deja" }, error: null });
  expect(await creerMonEspace("482913", "482913", true)).toEqual({ etat: "existe_deja" });
});

it("transmet un code faux, avec les essais restants", async () => {
  rpc.mockResolvedValue({ data: { etat: "code_faux", essais_restants: 4 }, error: null });
  expect(await ouvrirMonEspace("482913")).toEqual({ etat: "code_faux", essais_restants: 4 });
});

describe("n'appelle pas la base", () => {
  it.each([
    ["des codes différents", "482913", "482914", true],
    ["une case non cochée", "482913", "482913", false],
    ["un code trop court", "4829", "4829", true],
  ])("avec %s", async (_cas, code, confirmation, compris) => {
    expect(await creerMonEspace(code, confirmation, compris)).toEqual({ etat: "panne" });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("sans session", async () => {
    lireProfil.mockResolvedValue({ etat: "expiree" });
    expect(await ouvrirMonEspace("482913")).toEqual({ etat: "session_expiree" });
    expect(await lireMonEspace()).toEqual({ etat: "session_expiree" });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("si le contrôle de la session est en panne, sans la dire expirée", async () => {
    lireProfil.mockResolvedValue({ etat: "panne" });
    expect(await ouvrirMonEspace("482913")).toEqual({ etat: "panne" });
    expect(await lireMonEspace()).toEqual({ etat: "panne" });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("sans le secret du serveur, et n'écrit pas le code dans le journal", async () => {
    vi.stubEnv("SECRET_CODES_ESPACE", "");
    const journal = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await ouvrirMonEspace("482913")).toEqual({ etat: "panne" });
    expect(rpc).not.toHaveBeenCalled();
    expect(JSON.stringify(journal.mock.calls)).not.toContain("482913");
    journal.mockRestore();
  });
});

describe("un échec de la base", () => {
  const journal = vi.fn();
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(journal);
  });

  it("est une panne, pas un code faux ; seul le code d'erreur est noté", async () => {
    // La pire erreur possible : elle répète tout ce qui a été envoyé.
    rpc.mockImplementation(async (_fonction, { preuve }) => ({
      data: null,
      error: { code: "22023", message: `${preuve} 482913`, details: preuve, hint: preuve },
    }));
    expect(await ouvrirMonEspace("482913")).toEqual({ etat: "panne" });
    expect(await creerMonEspace("482913", "482913", true)).toEqual({ etat: "panne" });
    expect(journal.mock.calls).toEqual([
      ["Base : ouvrir_espace a échoué (22023)."],
      ["Base : creer_espace a échoué (22023)."],
    ]);
  });

  it("ne note pas un code d'erreur inattendu, qui pourrait être une valeur", async () => {
    for (const code of ["482913-secret", "a".repeat(64), 482913, undefined]) {
      rpc.mockResolvedValueOnce({ data: null, error: { code } });
      expect(await lireMonEspace()).toEqual({ etat: "panne" });
      expect(journal).toHaveBeenLastCalledWith("Base : etat_espace a échoué (sans code).");
    }
  });
});

describe("la liste des utilisateurs", () => {
  it("arrive entière, même sans e-mail ni date", async () => {
    const liste = [
      { id: "1", nom: "Léa Moreau", email: "lea@example.invalid", role: "collaborateur", inscrit_le: "2026-12-23T10:00:00+00:00" },
      { id: "2", nom: "Sophie Martin", email: "", role: "administrateur", inscrit_le: null },
    ];
    rpc.mockResolvedValue({ data: liste, error: null });
    expect(await listerUtilisateurs()).toEqual(liste);
    expect(rpc).toHaveBeenCalledWith("lister_utilisateurs");
  });

  it("signale un refus ou une réponse inattendue", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    rpc.mockResolvedValueOnce({ data: null, error: { code: "42501" } });
    expect(await listerUtilisateurs()).toBeNull();
    rpc.mockResolvedValueOnce({ data: [{ id: "1" }], error: null });
    expect(await listerUtilisateurs()).toBeNull();
  });
});
