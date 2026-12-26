import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/espace/route";
import { listerUtilisateurs } from "@/lib/donnees/utilisateurs";

const { rpc, lireProfil } = vi.hoisted(() => ({
  rpc: vi.fn(),
  lireProfil: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("@/lib/donnees/session", () => ({ lireProfil }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc }) }));

const NOTRE_SITE = "http://localhost:3000";
const envoyer = (demande: unknown, entetes = {}, signal?: AbortSignal) =>
  POST(
    new Request(`${NOTRE_SITE}/api/espace`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        host: "localhost:3000",
        origin: NOTRE_SITE,
        ...entetes,
      },
      body: JSON.stringify(demande),
      signal,
    }),
  );
const lireMonEspace = async () => (await envoyer({ action: "lire" })).json();
const verrouillerMonEspace = async () => (await envoyer({ action: "verrouiller" })).json();
const signalerMonActivite = async () => (await envoyer({ action: "signaler" })).json();
const ouvrirMonEspace = async (code: unknown) => (await envoyer({ action: "ouvrir", code })).json();
const creerMonEspace = async (code: unknown, confirmation: unknown, compris: unknown) =>
  (await envoyer({ action: "creer", code, confirmation, compris })).json();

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

it("ferme l'espace avant d'essayer un code : « ouvert » prouve alors que le code est juste", async () => {
  rpc.mockResolvedValue({ data: { etat: "bloque", secondes: 60 }, error: null });
  await ouvrirMonEspace("482913");
  expect(rpc.mock.calls.map(([fonction]) => fonction)).toEqual(["verrouiller_espace", "ouvrir_espace"]);
});

it("n'essaie pas le code si la fermeture échoue", async () => {
  const journal = vi.spyOn(console, "error").mockImplementation(() => {});
  rpc.mockResolvedValue({ data: null, error: { code: "57014" } });
  expect(await ouvrirMonEspace("482913")).toEqual({ etat: "panne" });
  expect(rpc.mock.calls.map(([fonction]) => fonction)).toEqual(["verrouiller_espace"]);
  journal.mockRestore();
});

it("transmet un code faux, avec les essais restants", async () => {
  rpc.mockResolvedValue({ data: { etat: "code_faux", essais_restants: 4 }, error: null });
  expect(await ouvrirMonEspace("482913")).toEqual({ etat: "code_faux", essais_restants: 4 });
});

describe("la route refuse, sans toucher à la base,", () => {
  it.each([
    ["un autre site", { origin: "https://exemple.invalid" }],
    ["une origine cachée", { origin: "null" }],
    ["un simple formulaire", { "Content-Type": "text/plain" }],
  ])("%s", async (_cas, entetes) => {
    expect((await envoyer({ action: "verrouiller" }, entetes)).status).toBe(403);
    expect(lireProfil).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });

  it("une demande illisible ou inconnue", async () => {
    expect((await envoyer(null)).status).toBe(400);
    expect(await (await envoyer({ action: "autre" })).json()).toEqual({ etat: "panne" });
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each(["verrouiller", "ouvrir"])("« %s », si le navigateur a abandonné entre-temps", async (action) => {
    const abandon = new AbortController();
    lireProfil.mockImplementationOnce(async () => {
      abandon.abort();
      return connecte;
    });
    await envoyer({ action, code: "482913" }, {}, abandon.signal);
    expect(rpc).not.toHaveBeenCalled();
  });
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
    rpc.mockImplementation(async (_fonction, envoi) => {
      if (!envoi) return { data: { etat: "verrouille" }, error: null };
      const { preuve } = envoi;
      return {
        data: null,
        error: { code: "22023", message: `${preuve} 482913`, details: preuve, hint: preuve },
      };
    });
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
