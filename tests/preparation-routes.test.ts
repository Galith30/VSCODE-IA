import { beforeEach, expect, it, vi } from "vitest";

import { relancer } from "@/app/(application)/documents/actions";
import { PUT } from "@/app/api/documents/[id]/route";
import { POST as ajouter } from "@/app/api/documents/route";
import { POST as suivre } from "@/app/api/documents/statuts/route";
import { lireDocument, listerDocuments } from "@/lib/donnees/documents";
import { lireDemandeur } from "@/lib/donnees/preparation";

const { rpc, lireProfil, ecrire, getClaims, preparerApresReponse, relancerPreparation } = vi.hoisted(() => ({
  rpc: vi.fn(), lireProfil: vi.fn(), ecrire: vi.fn(), getClaims: vi.fn(),
  preparerApresReponse: vi.fn(), relancerPreparation: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/donnees/session", () => ({ lireProfil }));
vi.mock("@/lib/ia/preparer", () => ({ preparerApresReponse, relancerPreparation }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    const suite = { insert: () => suite, update: () => suite, select: () => suite, eq: () => suite, single: ecrire, maybeSingle: ecrire };
    return { rpc, from: () => suite, auth: { getClaims } };
  },
}));

const ID = "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11";
const AUTRE = "0b6b7c1e-1111-4c39-9f0b-0d6b6f0c7a11";
const demande = (corps: unknown, origine = "http://localhost:3000") =>
  new Request("http://localhost:3000/api", {
    method: "POST",
    headers: { "content-type": "application/json", origin: origine, host: "localhost:3000" },
    body: JSON.stringify(corps),
  });
const saisie = { titre: "Relances", texte: "J+35", categorie: ID, motsCles: [] };
const params = { params: Promise.resolve({ id: ID }) };
const resume = {
  id: ID, titre: "T", auteur: "Léa", categorie: { id: ID, nom: "Paie" }, visibilite: "partage",
  ajoute_le: "2026-12-30T10:00:00Z", modifiable: true, format: "texte",
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  lireProfil.mockResolvedValue({ etat: "connecte", profil: { id: AUTRE, role: "collaborateur" } });
  ecrire.mockResolvedValue({ data: { id: ID }, error: null });
});

it("un document enregistré est préparé ; un document refusé, non", async () => {
  expect(await (await ajouter(demande(saisie))).json()).toEqual({ etat: "ajoute", id: ID });
  expect(await (await PUT(demande(saisie), params)).json()).toEqual({ etat: "modifie" });
  expect(preparerApresReponse.mock.calls).toEqual([[ID], [ID]]);
  ecrire.mockResolvedValue({ data: null, error: { code: "23503" } });
  await ajouter(demande(saisie));
  await PUT(demande(saisie), params);
  expect(preparerApresReponse).toHaveBeenCalledTimes(2);
});

it("le suivi rend les statuts que la base accepte de donner", async () => {
  rpc.mockResolvedValue({ data: [{ id: ID, statut: "pret", raison: null }], error: null });
  expect(await (await suivre(demande({ ids: [ID, AUTRE] }))).json()).toEqual({
    etat: "lus", statuts: { [ID]: { statut: "pret", raison: null } },
  });
  expect(rpc).toHaveBeenCalledWith("lire_statuts", { p_ids: [ID, AUTRE] });
  rpc.mockResolvedValue({ data: null, error: { code: "57014" } });
  expect(await (await suivre(demande({ ids: [ID] }))).json()).toEqual({ etat: "panne" });
});

it("le suivi refuse un autre site, une demande fausse et une session finie", async () => {
  expect((await suivre(demande({ ids: [ID] }, "http://ailleurs.example"))).status).toBe(403);
  for (const corps of [{}, { ids: [] }, { ids: ["x"] }, { ids: Array(101).fill(ID) }]) {
    expect((await suivre(demande(corps))).status).toBe(400);
  }
  lireProfil.mockResolvedValue({ etat: "expiree" });
  expect(await (await suivre(demande({ ids: [ID] }))).json()).toEqual({ etat: "session_expiree" });
  expect(rpc).not.toHaveBeenCalled();
});

it("« Réessayer » demande une session et un vrai numéro", async () => {
  relancerPreparation.mockResolvedValue("commencee");
  expect(await relancer(ID)).toBe("commencee");
  expect(await relancer("x")).toBe("introuvable");
  lireProfil.mockResolvedValue({ etat: "absente" });
  expect(await relancer(ID)).toBe("session_expiree");
  lireProfil.mockResolvedValue({ etat: "panne" });
  expect(await relancer(ID)).toBe("panne");
  expect(relancerPreparation).toHaveBeenCalledTimes(1);
});

it("les listes et la page portent le statut ; sans lui, elles s'affichent quand même", async () => {
  const filtres = { recherche: "", categorie: null, lesMiens: false, nombre: 20 };
  let statuts: unknown = { data: [{ id: ID, statut: "erreur", raison: "interrompue" }], error: null };
  rpc.mockImplementation(async (nom: string) => {
    if (nom === "lire_statuts") return statuts;
    if (nom === "lire_document") {
      return { data: { ...resume, texte: "x", nom_fichier: null, mots_cles: [], modifie_par: null }, error: null };
    }
    return { data: { total_partages: 1, total: 1, documents: [resume] }, error: null };
  });
  const statut = { statut: "erreur", raison: "interrompue" };
  expect((await listerDocuments(filtres))!.documents[0].statut).toEqual(statut);
  expect(await lireDocument(ID)).toMatchObject({ etat: "lu", document: { statut } });
  // Visible, mais sans statut dans la base : jamais présenté à l'IA.
  statuts = { data: [], error: null };
  expect((await listerDocuments(filtres))!.documents[0].statut).toEqual({ statut: "a_preparer", raison: null });
  // Avant la migration 0013, la fonction n'existe pas.
  statuts = { data: null, error: { code: "PGRST202" } };
  expect((await listerDocuments(filtres))!.documents[0]).not.toHaveProperty("statut");
});

it("la personne et sa session viennent du jeton vérifié", async () => {
  getClaims.mockResolvedValue({ data: { claims: { sub: AUTRE, session_id: ID } } });
  expect(await lireDemandeur()).toEqual({ personne: AUTRE, session: ID });
  for (const data of [null, { claims: { sub: AUTRE } }]) {
    getClaims.mockResolvedValue({ data });
    expect(await lireDemandeur()).toBeNull();
  }
});
