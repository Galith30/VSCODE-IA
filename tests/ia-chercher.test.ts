import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { vecteurDeRecherche } from "@/lib/ia/chercher";

const { rpc, lireDemandeur, creerClientAdmin } = vi.hoisted(() => ({
  rpc: vi.fn(), lireDemandeur: vi.fn(), creerClientAdmin: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/donnees/preparation", () => ({ lireDemandeur }));
vi.mock("@/lib/supabase/admin/client", () => ({ creerClientAdmin }));

const google = vi.fn();
const journal = vi.fn();
const vecteur = Array(768).fill(0.1);
let reserve: unknown;
let personne = 0;
const appels = (nom: string) => rpc.mock.calls.filter(([f]) => f === nom).map(([, valeurs]) => valeurs);
const refuser = (status: number) => async () =>
  Response.json({ error: { code: status, message: "Dupont" } }, { status });

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  vi.stubGlobal("fetch", google);
  vi.stubEnv("GEMINI_API_KEY", "fausse-cle-gemini");
  vi.spyOn(console, "error").mockImplementation(journal);
  reserve = { etat: "reserve", appel: "a1" };
  rpc.mockImplementation(async (nom: string) => ({ data: nom === "reserver_recherche_ia" ? reserve : null, error: null }));
  creerClientAdmin.mockReturnValue({ rpc });
  // Une autre personne à chaque essai : la mémoire des recherches est vide pour elle.
  lireDemandeur.mockResolvedValue({ personne: `p${++personne}`, session: "s1" });
  google.mockImplementation(async () =>
    Response.json({ embeddings: [{ values: vecteur }], usageMetadata: { promptTokenCount: 9 } }));
});
afterEach(() => {
  // Ni les mots cherchés, ni la clé, ni le message de Google dans le journal.
  expect(JSON.stringify(journal.mock.calls)).not.toMatch(/Dupont|fausse-cle/);
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("réserve, demande un seul vecteur avec la forme conseillée par Google, puis solde", async () => {
  expect(await vecteurDeRecherche("litige Dupont", "personnel")).toEqual(vecteur);
  expect(appels("reserver_recherche_ia")).toEqual([expect.objectContaining({
    p_personne: `p${personne}`, p_session: "s1", p_personnel: true, p_limite: 100, p_plafond: 1,
    p_demandes_par_minute: 100, p_tokens_par_minute: 30_000, p_demandes_par_jour: 1_000,
  })]);
  const { requests } = JSON.parse(google.mock.calls[0][1].body);
  expect(requests).toHaveLength(1);
  expect(requests[0].content.parts).toEqual([{ text: "task: search result | query: litige Dupont" }]);
  expect(requests[0].outputDimensionality).toBe(768);
  expect(appels("solder_appel_ia")).toEqual([{ p_appel: "a1", p_reussi: true, p_tokens: 9, p_cout: 9 * 0.2 / 1e6 }]);
});

it.each([
  ["verrouille", "VERROUILLE"], ["limite", null], ["occupe", null],
])("la base refuse la réserve (%s) : aucun mot ne part chez Google", async (etat, attendu) => {
  reserve = { etat };
  expect(await vecteurDeRecherche("Dupont", "personnel")).toBe(attendu);
  expect(google).not.toHaveBeenCalled();
});

it.each([
  ["trop de demandes", () => google.mockImplementation(refuser(429)), 0],
  ["Google en panne", () => google.mockImplementation(refuser(503)), null],
  ["réseau coupé", () => google.mockRejectedValue(new TypeError("Dupont")), null],
])("IA coupée (%s) : un seul essai, sans attendre", async (_, couper, cout) => {
  couper();
  expect(await vecteurDeRecherche("Dupont", "partage")).toBeNull();
  expect(google).toHaveBeenCalledTimes(1);
  expect(appels("solder_appel_ia")).toEqual([{ p_appel: "a1", p_reussi: false, p_tokens: null, p_cout: cout }]);
});

it("sans clé Gemini, sans clé Supabase ou sans session : pas de vecteur", async () => {
  vi.stubEnv("GEMINI_API_KEY", "");
  expect(await vecteurDeRecherche("Dupont", "partage")).toBeNull();
  creerClientAdmin.mockReturnValue(null);
  expect(await vecteurDeRecherche("Dupont", "partage")).toBeNull();
  lireDemandeur.mockResolvedValue(null);
  expect(await vecteurDeRecherche("Dupont", "partage")).toBeNull();
  expect(google).not.toHaveBeenCalled();
});

it("n'attend pas Google plus de 8 secondes", async () => {
  const limite = vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());
  google.mockImplementation(async (_: unknown, { signal }: RequestInit) => { signal!.throwIfAborted(); });
  expect(await vecteurDeRecherche("Dupont", "partage")).toBeNull();
  expect(limite).toHaveBeenCalledWith(8_000);
});

it("les mêmes mots avec un autre filtre ne comptent pas une deuxième fois, pendant 15 minutes", async () => {
  await vecteurDeRecherche("Congés", "partage");
  expect(await vecteurDeRecherche("congés", "partage")).toEqual(vecteur);
  expect(appels("reserver_recherche_ia")).toHaveLength(1);
  vi.advanceTimersByTime(15 * 60_000);
  await vecteurDeRecherche("congés", "partage");
  expect(appels("reserver_recherche_ia")).toHaveLength(2);
  // Une autre personne a sa propre limite.
  lireDemandeur.mockResolvedValue({ personne: "autre", session: "s2" });
  await vecteurDeRecherche("congés", "partage");
  expect(appels("reserver_recherche_ia")).toHaveLength(3);
});

it("après une panne, les mêmes mots ne repartent pas avant une minute", async () => {
  google.mockImplementationOnce(refuser(503));
  expect(await vecteurDeRecherche("Dupont", "partage")).toBeNull();
  expect(await vecteurDeRecherche("Dupont", "partage")).toBeNull();
  expect(google).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(60_000);
  expect(await vecteurDeRecherche("Dupont", "partage")).toEqual(vecteur);
});

it("rien n'est gardé en mémoire pour l'espace personnel, ni repris d'une recherche partagée", async () => {
  await vecteurDeRecherche("Dupont", "partage");
  reserve = { etat: "verrouille" };
  expect(await vecteurDeRecherche("Dupont", "personnel")).toBe("VERROUILLE");
  reserve = { etat: "reserve", appel: "a2" };
  await vecteurDeRecherche("Durand", "personnel");
  await vecteurDeRecherche("Durand", "personnel");
  expect(appels("reserver_recherche_ia")).toHaveLength(4);
});
