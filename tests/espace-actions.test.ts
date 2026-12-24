import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  creerMonEspace,
  lireMonEspace,
  ouvrirMonEspace,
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

  it("sans le secret du serveur, et n'écrit pas le code dans le journal", async () => {
    vi.stubEnv("SECRET_CODES_ESPACE", "");
    const journal = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await ouvrirMonEspace("482913")).toEqual({ etat: "panne" });
    expect(rpc).not.toHaveBeenCalled();
    expect(JSON.stringify(journal.mock.calls)).not.toContain("482913");
    journal.mockRestore();
  });
});

it("une erreur de la base est une panne, pas un code faux", async () => {
  rpc.mockResolvedValue({ data: null, error: { message: "x" } });
  expect(await ouvrirMonEspace("482913")).toEqual({ etat: "panne" });
});

it("la liste des utilisateurs signale un refus ou une réponse inattendue", async () => {
  rpc.mockResolvedValueOnce({ data: null, error: { code: "42501" } });
  expect(await listerUtilisateurs()).toBeNull();
  rpc.mockResolvedValueOnce({ data: [{ id: "1" }], error: null });
  expect(await listerUtilisateurs()).toBeNull();
});
