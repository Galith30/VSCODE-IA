import { beforeEach, expect, it, vi } from "vitest";

import { chercher } from "@/app/(application)/bibliotheque/personnel/actions";
import { adresseBibliotheque, lireFiltres, nettoyerRecherche } from "@/lib/documents/filtres";
import { listerDocuments } from "@/lib/donnees/documents";

const { lireProfil, rpc } = vi.hoisted(() => ({ lireProfil: vi.fn(), rpc: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/donnees/session", () => ({ lireProfil }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc }) }));

const document = {
  id: "d1",
  titre: "Relances",
  auteur: "Léa",
  categorie: { id: "c1", nom: "Facturation" },
  visibilite: "partage",
  ajoute_le: "2026-12-29T10:00:00Z",
  modifiable: false,
  format: "texte",
  titre_trouve: [{ texte: "Relances", trouve: false }],
  mots_cles_trouves: [],
  extrait: [
    { texte: "Les", trouve: false },
    { texte: " ", trouve: false },
    { texte: "factures", trouve: true },
    { texte: ".", trouve: false },
  ],
};
const filtres = { recherche: "facture", categorie: null, lesMiens: true, nombre: 40 };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  lireProfil.mockResolvedValue({ etat: "connecte" });
});

it("garde la recherche et les filtres dans l'adresse", () => {
  expect(lireFiltres({ q: "  compte   rendu\0 ", mes: "oui" })).toMatchObject({ recherche: "compte rendu", lesMiens: true });
  expect(lireFiltres({ q: ["a", "b"] }).recherche).toBe("");
  expect(adresseBibliotheque({ recherche: "R&D = 100 %" })).toBe("/bibliotheque?q=R%26D+%3D+100+%25");
  expect(adresseBibliotheque({ recherche: "tva" }, "/admin")).toBe("/admin?q=tva");
  expect(adresseBibliotheque({ recherche: "" })).toBe("/bibliotheque");
  // Trop long, et coupé au milieu d'un émoji : la base refuserait une moitié.
  const longue = nettoyerRecherche("a".repeat(199) + "😀");
  expect(longue).toHaveLength(200);
  expect(longue.isWellFormed()).toBe(true);
  expect(nettoyerRecherche({ toString: () => "x" })).toBe("");
});

it("cherche dans les documents partagés seulement, et recolle le passage", async () => {
  rpc.mockResolvedValue({ data: { total_partages: 3, total: 1, documents: [document] }, error: null });
  const liste = await listerDocuments(filtres);
  expect(rpc.mock.calls).toEqual([
    ["chercher_documents", { p_recherche: "facture", p_portee: "partage", p_categorie: null, p_les_miens: true, p_nombre: 40 }],
    ["lire_statuts", { p_ids: ["d1"] }],
  ]);
  expect(liste?.documents[0]).toMatchObject({
    extrait: [
      { texte: "Les ", trouve: false },
      { texte: "factures", trouve: true },
      { texte: ".", trouve: false },
    ],
  });
});

it("rend la date de modification, avec ou sans recherche, et accepte une base sans la migration 0012", async () => {
  for (const [modifie_le, attendu] of [["2026-12-29T23:30:00Z", "30 déc. 2026"], [null, null], [undefined, null]]) {
    rpc.mockResolvedValue({
      data: { total_partages: 1, total: 1, documents: [{ ...document, modifie_le }] },
      error: null,
    });
    for (const recherche of ["facture", ""]) {
      const liste = await listerDocuments({ ...filtres, recherche });
      expect(liste?.documents[0].modifie_le).toBe(attendu);
    }
  }
});

it("sans mot, rend la liste habituelle ; une panne ne ressemble pas à « aucun résultat »", async () => {
  rpc.mockResolvedValue({ data: { total_partages: 0, total: 0, documents: [] }, error: null });
  await listerDocuments({ ...filtres, recherche: "" });
  expect(rpc.mock.calls[0][0]).toBe("lister_documents");
  rpc.mockResolvedValue({ data: null, error: { code: "57014", message: "facture" } });
  expect(await listerDocuments(filtres)).toBeNull();
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("facture");
});

it("dans mes dossiers : la portée est toujours « personnel »", async () => {
  rpc.mockResolvedValue({ data: { total_partages: 3, total: 1, documents: [{ ...document, visibilite: "personnel" }] }, error: null });
  expect(await chercher(" Martin ")).toMatchObject({ etat: "trouve", total: 1 });
  expect(rpc.mock.calls[0][1]).toMatchObject({ p_recherche: "Martin", p_portee: "personnel", p_categorie: null });
  // La base ne rend rien quand l'espace est verrouillé.
  rpc.mockResolvedValue({ data: null, error: null });
  expect(await chercher("Martin")).toEqual({ etat: "verrouille" });
  rpc.mockResolvedValue({ data: null, error: { code: "57014" } });
  expect(await chercher("Martin")).toEqual({ etat: "panne" });
  rpc.mockClear();
  lireProfil.mockResolvedValue({ etat: "expiree" });
  expect(await chercher("Martin")).toEqual({ etat: "session_expiree" });
  expect(rpc).not.toHaveBeenCalled();
});
