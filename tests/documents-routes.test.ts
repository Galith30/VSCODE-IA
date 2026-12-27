import { beforeEach, expect, it, vi } from "vitest";

import { GET } from "@/app/api/documents/[id]/route";
import { POST } from "@/app/api/documents/route";
import { listerDocuments } from "@/lib/donnees/documents";

const { rpc, insert, single, lireProfil } = vi.hoisted(() => ({
  rpc: vi.fn(),
  insert: vi.fn(),
  single: vi.fn(),
  lireProfil: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/donnees/session", () => ({ lireProfil }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ rpc, from: () => ({ insert }) }),
}));

const ID = "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11";
const saisie = { titre: "Relances", texte: "J+35", categorie: ID, motsCles: [] };

const envoyer = async (corps: unknown, origine = "http://localhost:3000") => {
  const reponse = await POST(
    new Request("http://localhost:3000/api/documents", {
      method: "POST",
      headers: { "content-type": "application/json", origin: origine, host: "localhost:3000" },
      body: JSON.stringify(corps),
    }),
  );
  return { statut: reponse.status, corps: reponse.ok ? await reponse.json() : null };
};
const lire = async (id: string) =>
  (await GET(new Request("http://localhost:3000"), { params: Promise.resolve({ id }) })).json();

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  lireProfil.mockResolvedValue({ etat: "connecte" });
  insert.mockReturnValue({ select: () => ({ single }) });
  single.mockResolvedValue({ data: { id: ID }, error: null });
});

it("ajoute un document sans envoyer ni auteur, ni date, ni visibilité", async () => {
  const pirate = { ...saisie, auteur_id: "autre", visibilite: "personnel", ajoute_le: "2000-01-01" };
  expect((await envoyer(pirate)).corps).toEqual({ etat: "ajoute", id: ID });
  expect(insert).toHaveBeenCalledWith({
    titre: "Relances",
    texte: "J+35",
    categorie_id: ID,
    mots_cles: [],
  });
});

it("revérifie la saisie, l'origine et la session avant d'écrire", async () => {
  expect((await envoyer({ ...saisie, texte: " " })).corps).toMatchObject({ etat: "refuse" });
  expect((await envoyer(saisie, "https://autre.example")).statut).toBe(403);
  expect((await envoyer(null)).statut).toBe(400);
  lireProfil.mockResolvedValue({ etat: "expiree" });
  expect((await envoyer(saisie)).corps).toEqual({ etat: "session_expiree" });
  expect(insert).not.toHaveBeenCalled();
});

it("explique une catégorie refusée par la base, et tait les autres erreurs", async () => {
  single.mockResolvedValue({ data: null, error: { code: "23503", message: "secret" } });
  expect((await envoyer(saisie)).corps).toEqual({
    etat: "refuse",
    erreurs: { categorie: "Choisissez une catégorie." },
  });
  single.mockResolvedValue({ data: null, error: { code: "XX000", message: "secret" } });
  expect((await envoyer(saisie)).corps).toEqual({ etat: "panne" });
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("secret");
});

it("donne la même réponse pour un document absent et une adresse fausse", async () => {
  rpc.mockResolvedValue({ data: null, error: null });
  expect(await lire(ID)).toEqual({ etat: "introuvable" });
  expect(await lire("nimporte")).toEqual({ etat: "introuvable" });
  expect(rpc).toHaveBeenCalledTimes(1);
});

it("ne lit rien sans session, et signale une panne", async () => {
  lireProfil.mockResolvedValue({ etat: "absente" });
  expect(await lire(ID)).toEqual({ etat: "session_expiree" });
  expect(rpc).not.toHaveBeenCalled();
  lireProfil.mockResolvedValue({ etat: "connecte" });
  rpc.mockResolvedValue({ data: null, error: { code: "57014" } });
  expect(await lire(ID)).toEqual({ etat: "panne" });
});

it("signale une réponse inattendue de la base au lieu d'une liste vide", async () => {
  rpc.mockResolvedValue({ data: { total: 0 }, error: null });
  expect(await listerDocuments({ categorie: null, lesMiens: false, nombre: 20 })).toBeNull();
});
