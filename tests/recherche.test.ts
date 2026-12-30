import { beforeEach, expect, it, vi } from "vitest";

import { chercher } from "@/app/(application)/bibliotheque/personnel/actions";
import { adresseBibliotheque, lireFiltres, nettoyerRecherche } from "@/lib/documents/filtres";
import { SEUIL_RESSEMBLANCE } from "@/lib/ia/reglages";
import { chercherPartages, listerAPreparer, listerDocuments } from "@/lib/donnees/documents";

const { lireProfil, rpc, vecteurDeRecherche } = vi.hoisted(() => ({
  lireProfil: vi.fn(), rpc: vi.fn(), vecteurDeRecherche: vi.fn(),
}));
vi.mock("@/lib/ia/chercher", () => ({ vecteurDeRecherche }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/donnees/session", () => ({ lireProfil }));
const requete = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc, from: requete.from }) }));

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
  vecteurDeRecherche.mockResolvedValue(null);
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

it("dans l'administration : mots exacts, documents partagés seulement, jamais l'IA", async () => {
  rpc.mockResolvedValue({ data: { total_partages: 3, total: 1, documents: [document] }, error: null });
  const liste = await listerDocuments(filtres);
  expect(rpc.mock.calls).toEqual([
    ["chercher_documents", { p_recherche: "facture", p_portee: "partage", p_categorie: null, p_les_miens: true, p_nombre: 40 }],
    ["lire_statuts", { p_ids: ["d1"] }],
  ]);
  expect(vecteurDeRecherche).not.toHaveBeenCalled();
  expect(liste).not.toHaveProperty("mode");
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

const trouves = { data: { total_partages: 3, total: 1, documents: [document] }, error: null };
const fonctions = () => rpc.mock.calls.map(([nom]) => nom).filter((nom) => nom !== "lire_statuts");

it("par le sens : la base compare le vecteur, avec le seuil, la portée et les filtres", async () => {
  vecteurDeRecherche.mockResolvedValue([0.5, 0.25]);
  rpc.mockResolvedValue(trouves);
  expect(await chercherPartages(filtres)).toMatchObject({ mode: "sens", total: 1 });
  expect(vecteurDeRecherche).toHaveBeenCalledWith("facture", "partage");
  expect(rpc.mock.calls[0]).toEqual(["trouver_documents", {
    p_recherche: "facture", p_portee: "partage", p_categorie: null, p_les_miens: true, p_nombre: 40,
    p_vecteur: "[0.5,0.25]", p_seuil: SEUIL_RESSEMBLANCE,
  }]);
  expect(fonctions()).toEqual(["trouver_documents"]);
});

it("sans IA, ou si la comparaison échoue : mots exacts, et l'écran le sait", async () => {
  rpc.mockResolvedValue(trouves);
  expect(await chercherPartages(filtres)).toMatchObject({ mode: "secours", total: 1 });
  expect(fonctions()).toEqual(["chercher_documents"]);
  rpc.mockClear();
  // Par exemple, avant la migration 0014.
  vecteurDeRecherche.mockResolvedValue([1]);
  rpc.mockResolvedValueOnce({ data: null, error: { code: "PGRST202" } });
  expect(await chercherPartages(filtres)).toMatchObject({ mode: "secours", total: 1 });
  expect(fonctions()).toEqual(["trouver_documents", "chercher_documents"]);
});

it("le filtre par statut passe par la base ; un statut inventé est ignoré", async () => {
  rpc.mockResolvedValue(trouves);
  expect(lireFiltres({ statut: "a_preparer" }).statut).toBe("a_preparer");
  expect(lireFiltres({ statut: "secret" }).statut).toBeNull();
  expect(adresseBibliotheque({ statut: "erreur" }, "/admin")).toBe("/admin?statut=erreur");
  await listerDocuments({ ...filtres, recherche: "", lesMiens: false, statut: "a_preparer" });
  expect(rpc.mock.calls[0]).toEqual(["trouver_documents", {
    p_recherche: "", p_portee: "partage", p_categorie: null, p_les_miens: false, p_nombre: 40, p_statut: "a_preparer",
  }]);
  expect(vecteurDeRecherche).not.toHaveBeenCalled();
});

it("les documents à préparer : partagés seulement, ceux qui ont échoué en dernier", async () => {
  let reponse: object = { data: [{ id: "a" }, { id: "b" }], error: null };
  const etapes: unknown[][] = [];
  requete.from.mockImplementation((table: string) => {
    etapes.push(["from", table]);
    const suite: object = new Proxy({}, {
      get: (_, nom: string) => nom === "then"
        ? (finir: (valeur: object) => void) => finir(reponse)
        : (...valeurs: unknown[]) => { etapes.push([nom, ...valeurs]); return suite; },
    });
    return suite;
  });
  expect(await listerAPreparer()).toEqual(["a", "b"]);
  expect(etapes).toContainEqual(["eq", "visibilite", "partage"]);
  expect(etapes.filter(([nom]) => nom === "order")).toEqual([
    ["order", "statut", { nullsFirst: true }], ["order", "ajoute_le", { ascending: false }],
  ]);
  expect(etapes.find(([nom]) => nom === "or")![1]).toMatch(
    /^statut\.is\.null,statut\.eq\.erreur,and\(statut\.eq\.en_preparation,signale_le\.lt\.\d{4}-[\d:.TZ-]+\)$/);
  reponse = { data: null, error: { code: "57014" } };
  expect(await listerAPreparer()).toBeNull();
});

it("dans mes dossiers : la portée est toujours « personnel »", async () => {
  rpc.mockResolvedValue({ data: { total_partages: 3, total: 1, documents: [{ ...document, visibilite: "personnel" }] }, error: null });
  expect(await chercher(" Martin ")).toMatchObject({ etat: "trouve", total: 1, mode: "secours" });
  expect(vecteurDeRecherche).toHaveBeenCalledWith("Martin", "personnel");
  expect(rpc.mock.calls[0][1]).toMatchObject({ p_recherche: "Martin", p_portee: "personnel", p_categorie: null });
  // La base ne rend rien quand l'espace est verrouillé.
  rpc.mockResolvedValue({ data: null, error: null });
  expect(await chercher("Martin")).toEqual({ etat: "verrouille" });
  rpc.mockResolvedValue({ data: null, error: { code: "57014" } });
  expect(await chercher("Martin")).toEqual({ etat: "panne" });
  rpc.mockClear();
  // Espace verrouillé dès la réserve : on ne cherche même pas par mots exacts.
  vecteurDeRecherche.mockResolvedValue("VERROUILLE");
  expect(await chercher("Martin")).toEqual({ etat: "verrouille" });
  lireProfil.mockResolvedValue({ etat: "expiree" });
  expect(await chercher("Martin")).toEqual({ etat: "session_expiree" });
  expect(rpc).not.toHaveBeenCalled();
});
