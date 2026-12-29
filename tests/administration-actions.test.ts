import { beforeEach, expect, it, vi } from "vitest";

import { nommerCategorie, reclasser, retirerCategorie } from "@/app/(application)/admin/actions";
import { compterParCategorie } from "@/lib/donnees/categories";
import { listerCategories } from "@/lib/donnees/documents";

const { lireProfil, demandes, reponse } = vi.hoisted(() => ({
  lireProfil: vi.fn(),
  demandes: [] as unknown[][],
  reponse: { data: { id: "x" } as unknown, error: null as { code: string } | null },
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/donnees/session", () => ({ lireProfil }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    const suite: Record<string, unknown> = {
      maybeSingle: async () => reponse,
      then: (suivre: (valeur: unknown) => unknown) => Promise.resolve(reponse).then(suivre),
    };
    for (const nom of ["from", "rpc", "select", "insert", "update", "delete", "eq"]) {
      suite[nom] = (...valeurs: unknown[]) => (demandes.push([nom, ...valeurs]), suite);
    }
    return { from: suite.from, rpc: suite.rpc };
  },
}));

const ID = "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11";
const AUTRE = "0b6b7c1e-1111-4c39-9f0b-0d6b6f0c7a11";
const connecter = (role: string) => lireProfil.mockResolvedValue({ etat: "connecte", profil: { id: "1", role } });
const repondre = (data: unknown, code?: string) => Object.assign(reponse, { data, error: code ? { code } : null });

beforeEach(() => {
  demandes.length = 0;
  vi.spyOn(console, "error").mockImplementation(() => {});
  connecter("administrateur");
  repondre({ id: ID });
});

it("un collaborateur ou un visiteur n'atteint jamais la base", async () => {
  const actions = [() => reclasser(ID, AUTRE), () => nommerCategorie(null, "Paie"), () => nommerCategorie(ID, "Paie"), () => retirerCategorie(ID)];
  for (const [profil, etat] of [
    [{ etat: "connecte", profil: { id: "1", role: "collaborateur" } }, "introuvable"],
    [{ etat: "expiree" }, "session_expiree"],
    [{ etat: "panne" }, "panne"],
  ] as const) {
    lireProfil.mockResolvedValue(profil);
    for (const action of actions) expect(await action()).toEqual({ etat });
  }
  expect(demandes).toEqual([]);
});

it("change la catégorie d'un document partagé, et rien d'autre", async () => {
  expect(await reclasser(ID, AUTRE)).toEqual({ etat: "fait" });
  expect(demandes).toEqual([
    ["from", "documents"], ["update", { categorie_id: AUTRE }], ["eq", "id", ID], ["eq", "visibilite", "partage"], ["select", "id"],
  ]);
  repondre(null);
  expect(await reclasser(ID, AUTRE)).toEqual({ etat: "introuvable" });
  repondre(null, "23503");
  expect(await reclasser(ID, AUTRE)).toMatchObject({ etat: "refuse" });
  expect(await reclasser(ID, "x")).toMatchObject({ etat: "refuse" });
});

it("crée et renomme une catégorie, avec un nom nettoyé", async () => {
  expect(await nommerCategorie(null, "  Ressources   humaines ")).toEqual({ etat: "fait" });
  expect(demandes).toEqual([["from", "categories"], ["insert", { nom: "Ressources humaines" }]]);
  expect(await nommerCategorie(ID, "Paie")).toEqual({ etat: "fait" });
  expect(demandes).toContainEqual(["update", { nom: "Paie" }]);
  for (const nom of [" ", "a".repeat(51), null as unknown as string]) {
    expect(await nommerCategorie(null, nom)).toMatchObject({ etat: "refuse" });
  }
  repondre(null, "23505");
  expect(await nommerCategorie(null, "paie")).toEqual({ etat: "refuse", erreur: "Cette catégorie existe déjà." });
  expect(await nommerCategorie(ID, "paie")).toEqual({ etat: "refuse", erreur: "Cette catégorie existe déjà." });
});

it("ne supprime ni une catégorie occupée, ni une catégorie absente", async () => {
  expect(await retirerCategorie(ID)).toEqual({ etat: "fait" });
  repondre(null, "23503");
  expect(await retirerCategorie(ID)).toMatchObject({ etat: "refuse", erreur: expect.stringContaining("Déplacez-le d'abord") });
  // « Dossiers clients » : la base ne trouve aucune ligne.
  repondre(null);
  expect(await retirerCategorie(ID)).toEqual({ etat: "introuvable" });
  expect(await retirerCategorie("x")).toEqual({ etat: "introuvable" });
});

it("range les catégories dans l'ordre du français, sans nombre pour « Dossiers clients »", async () => {
  repondre([{ id: "1", nom: "Facturation", nombre: 2 }, { id: "2", nom: "Événements", nombre: 0 }, { id: "3", nom: "Dossiers clients", nombre: null }]);
  expect((await compterParCategorie())?.map(({ nom, nombre }) => [nom, nombre])).toEqual([["Dossiers clients", null], ["Événements", 0], ["Facturation", 2]]);
  expect((await listerCategories())?.map(({ nom }) => nom)).toEqual(["Dossiers clients", "Événements", "Facturation"]);
  repondre(null, "42501");
  expect(await compterParCategorie()).toBeNull();
});
