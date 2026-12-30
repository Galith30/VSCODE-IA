import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { preparerApresReponse, relancerPreparation } from "@/lib/ia/preparer";

const { rpc, enSuite, lireDemandeur, lireTexteAPreparer, creerClientAdmin } = vi.hoisted(() => ({
  rpc: vi.fn(),
  enSuite: [] as (() => Promise<void>)[],
  lireDemandeur: vi.fn(),
  lireTexteAPreparer: vi.fn(),
  creerClientAdmin: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (tache: () => Promise<void>) => enSuite.push(tache) }));
vi.mock("@/lib/donnees/preparation", () => ({ lireDemandeur, lireTexteAPreparer }));
vi.mock("@/lib/supabase/admin/client", () => ({ creerClientAdmin }));

const DOC = "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11";
const LEA = { personne: "0b6b7c1e-1111-4c39-9f0b-0d6b6f0c7a11", session: "0b6b7c1e-2222-4c39-9f0b-0d6b6f0c7a11" };
const SECRET = "Budget secret du client Dupont";
const google = vi.fn();
const journal = vi.fn();
/** Les réponses de la base, par fonction : la dernière sert ensuite à chaque appel. */
let base: Record<string, unknown[]>;

const vecteur = Array(768).fill(0.1);
/** Le faux Gemini : un vecteur par texte reçu. */
const accepter = async (_: unknown, { body }: { body: string }) =>
  Response.json({
    embeddings: JSON.parse(body).requests.map(() => ({ values: vecteur })),
    usageMetadata: { promptTokenCount: 12 },
  });
const refuser = (status: number) => async () =>
  Response.json({ error: { code: status, message: SECRET } }, { status });
const appels = (nom: string) => rpc.mock.calls.filter(([fonction]) => fonction === nom).map(([, valeurs]) => valeurs);

async function preparer() {
  preparerApresReponse(DOC);
  const fin = enSuite.shift()!();
  await vi.runAllTimersAsync();
  await fin;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  enSuite.length = 0;
  vi.stubGlobal("fetch", google);
  vi.stubEnv("GEMINI_API_KEY", "fausse-cle-gemini");
  vi.spyOn(console, "error").mockImplementation(journal);
  base = {
    commencer_preparation: [{ etat: "commencee", preparation: "p1" }],
    reserver_appel_ia: [{ etat: "reserve", appel: "a1" }],
    solder_appel_ia: [null],
    enregistrer_preparation: ["enregistree"],
    echouer_preparation: [null],
  };
  rpc.mockImplementation(async (nom: string) => ({
    data: base[nom].length > 1 ? base[nom].shift() : base[nom][0], error: null,
  }));
  creerClientAdmin.mockReturnValue({ rpc });
  lireDemandeur.mockResolvedValue(LEA);
  lireTexteAPreparer.mockResolvedValue({ titre: "Dupont", texte: SECRET });
  google.mockImplementation(accepter);
});
afterEach(() => {
  // Ni texte, ni clé, ni message de Google dans le journal, quel que soit l'essai.
  expect(JSON.stringify(journal.mock.calls)).not.toMatch(/Dupont|Budget|fausse-cle/);
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("prépare un document : réserve, demande un vecteur par passage, solde, puis range", async () => {
  await preparer();
  expect(appels("commencer_preparation")).toEqual([
    { p_document: DOC, p_personne: LEA.personne, p_session: LEA.session, p_limite: 30, p_relance: false },
  ]);
  expect(appels("reserver_appel_ia")).toEqual([expect.objectContaining({
    p_preparation: "p1", p_personne: LEA.personne, p_session: LEA.session, p_demandes: 1, p_plafond: 1,
    p_demandes_par_minute: 100, p_tokens_par_minute: 30_000, p_demandes_par_jour: 1_000,
  })]);
  const [{ p_tokens, p_cout }] = appels("reserver_appel_ia");
  expect(p_cout).toBeCloseTo((p_tokens * 0.2) / 1e6, 12);
  const [adresse, demande] = google.mock.calls[0];
  expect(String(adresse)).toContain("/models/gemini-embedding-2:batchEmbedContents");
  // La clé part dans un en-tête : jamais dans l'adresse, qui finit dans des journaux.
  expect(String(adresse)).not.toContain("fausse-cle");
  const { requests } = JSON.parse(demande.body);
  expect(requests).toHaveLength(1);
  expect(requests[0].content.parts).toEqual([{ text: `title: Dupont | text: ${SECRET}` }]);
  expect(requests[0].outputDimensionality).toBe(768);
  expect(appels("solder_appel_ia")).toEqual([{ p_appel: "a1", p_reussi: true, p_tokens: 12, p_cout: 12 * 0.2 / 1e6 }]);
  expect(appels("enregistrer_preparation")).toEqual([
    { p_preparation: "p1", p_personne: LEA.personne, p_session: LEA.session, p_passages: [{ texte: SECRET, vecteur }] },
  ]);
  expect(appels("echouer_preparation")).toEqual([]);
});

it("un long texte part en plusieurs envois, tous sous la minute de Google", async () => {
  for (const texte of ["Mot simple. ".repeat(20_000), "2026 ".repeat(20_000)]) {
    rpc.mockClear();
    google.mockClear();
    lireTexteAPreparer.mockResolvedValue({ titre: "Long", texte });
    await preparer();
    const reserves = appels("reserver_appel_ia");
    expect(reserves.length).toBeGreaterThan(3);
    expect(google).toHaveBeenCalledTimes(reserves.length);
    for (const { p_demandes, p_tokens } of reserves) {
      expect(p_demandes).toBeLessThanOrEqual(20);
      expect(p_tokens).toBeLessThanOrEqual(15_000);
    }
    const [{ p_passages }] = appels("enregistrer_preparation");
    expect(p_passages).toHaveLength(reserves.reduce((n, { p_demandes }) => n + p_demandes, 0));
  }
});

it("quand la minute est pleine, attend le temps demandé avant d'envoyer", async () => {
  base.reserver_appel_ia = [{ etat: "attendre", secondes: 42 }, { etat: "reserve", appel: "a1" }];
  preparerApresReponse(DOC);
  const fin = enSuite.shift()!();
  await vi.advanceTimersByTimeAsync(41_000);
  expect(google).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1_000);
  await fin;
  expect(google).toHaveBeenCalledTimes(1);
  expect(appels("enregistrer_preparation")).toHaveLength(1);
});

it("« trop de demandes » : attend, réussit au nouvel essai", async () => {
  google.mockImplementationOnce(refuser(429));
  await preparer();
  expect(google).toHaveBeenCalledTimes(2);
  // Chaque essai a sa propre réserve, et le refus ne coûte rien.
  expect(appels("reserver_appel_ia")).toHaveLength(2);
  expect(appels("solder_appel_ia")[0]).toMatchObject({ p_reussi: false, p_cout: 0 });
  expect(appels("enregistrer_preparation")).toHaveLength(1);
});

it("« trop de demandes » sans fin : 3 nouveaux essais, puis « Erreur »", async () => {
  google.mockImplementation(refuser(429));
  await preparer();
  expect(google).toHaveBeenCalledTimes(4);
  expect(appels("echouer_preparation")).toEqual([{ p_preparation: "p1", p_raison: "trop_de_demandes" }]);
  expect(appels("enregistrer_preparation")).toEqual([]);
});

it.each([
  ["clé absente", () => vi.stubEnv("GEMINI_API_KEY", ""), 0, 0],
  ["Google refuse", () => google.mockImplementation(refuser(400)), 1, 0],
  ["Google en panne", () => google.mockImplementation(refuser(503)), 1, null],
  ["réseau coupé", () => google.mockRejectedValue(new TypeError(SECRET)), 1, null],
  ["vecteur trop court", () => google.mockImplementation(async () => Response.json({ embeddings: [{ values: [1] }] })), 1, null],
  ["réponse vide", () => google.mockImplementation(async () => Response.json({})), 1, null],
])("IA coupée (%s) : « Erreur », sans nouvel essai", async (_, couper, envois, cout) => {
  couper();
  await preparer();
  expect(google).toHaveBeenCalledTimes(envois);
  expect(appels("echouer_preparation")).toEqual([{ p_preparation: "p1", p_raison: "ia_indisponible" }]);
  // Sans réponse claire, Google a peut-être facturé : la réserve reste comptée.
  expect(appels("solder_appel_ia")).toEqual([{ p_appel: "a1", p_reussi: false, p_tokens: null, p_cout: cout }]);
});

it("sans réponse, l'appel est abandonné après 30 secondes", async () => {
  vi.useRealTimers();
  const limite = vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());
  google.mockImplementation(async (_: unknown, { signal }: RequestInit) => { signal!.throwIfAborted(); });
  preparerApresReponse(DOC);
  await enSuite.shift()!();
  expect(limite).toHaveBeenCalledWith(30_000);
  expect(appels("echouer_preparation")).toEqual([{ p_preparation: "p1", p_raison: "ia_indisponible" }]);
});

it.each([
  ["limite", "limite"],
  ["verrouille", "espace_verrouille"],
])("la base refuse la réserve (%s) : rien n'est envoyé à Google", async (etat, raison) => {
  base.reserver_appel_ia = [{ etat }];
  await preparer();
  expect(google).not.toHaveBeenCalled();
  expect(appels("echouer_preparation")).toEqual([{ p_preparation: "p1", p_raison: raison }]);
});

it("le document a changé entre-temps : s'arrête sans toucher au nouveau", async () => {
  base.reserver_appel_ia = [{ etat: "depassee" }];
  await preparer();
  base.reserver_appel_ia = [{ etat: "reserve", appel: "a1" }];
  base.enregistrer_preparation = ["depassee"];
  await preparer();
  expect(appels("echouer_preparation")).toEqual([]);
});

it("l'espace s'est verrouillé : le texte n'est ni lu, ni envoyé, ni rangé", async () => {
  lireTexteAPreparer.mockResolvedValue(null);
  await preparer();
  expect(google).not.toHaveBeenCalled();
  lireTexteAPreparer.mockResolvedValue({ titre: "Dupont", texte: SECRET });
  base.enregistrer_preparation = ["verrouille"];
  await preparer();
  expect(appels("echouer_preparation").map(({ p_raison }) => p_raison)).toEqual(["espace_verrouille", "espace_verrouille"]);
});

it.each(["deja", "limite", "verrouille", "introuvable"])("rien ne part si la base répond « %s »", async (etat) => {
  base.commencer_preparation = [{ etat }];
  await preparer();
  expect(await relancerPreparation(DOC)).toBe(etat);
  expect(enSuite).toEqual([]);
  expect(google).not.toHaveBeenCalled();
});

it("« Réessayer » répond tout de suite, et prépare ensuite", async () => {
  expect(await relancerPreparation(DOC)).toBe("commencee");
  expect(appels("commencer_preparation")[0].p_relance).toBe(true);
  expect(google).not.toHaveBeenCalled();
  await enSuite.shift()!();
  expect(appels("enregistrer_preparation")).toHaveLength(1);
});

it("sans clé Supabase, sans session ou base en panne : rien ne part, et « Réessayer » le dit", async () => {
  creerClientAdmin.mockReturnValue(null);
  expect(await relancerPreparation(DOC)).toBe("panne");
  creerClientAdmin.mockReturnValue({ rpc });
  rpc.mockRejectedValue(new Error(SECRET));
  expect(await relancerPreparation(DOC)).toBe("panne");
  lireDemandeur.mockResolvedValue(null);
  expect(await relancerPreparation(DOC)).toBe("panne");
  await preparer();
  expect(google).not.toHaveBeenCalled();
});
