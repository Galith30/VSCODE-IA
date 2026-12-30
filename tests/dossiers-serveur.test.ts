import { beforeEach, expect, it, vi } from "vitest";

import { supprimer } from "@/app/(application)/documents/actions";
import { GET as telecharger } from "@/app/api/documents/[id]/fichier/route";
import { GET, PUT } from "@/app/api/documents/[id]/route";
import { POST } from "@/app/api/documents/route";
import { listerDossiers } from "@/lib/donnees/documents";

const { rpc, insert, update, single, maybeSingle, upload, remove, createSignedUrl } = vi.hoisted(() => ({
  rpc: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  single: vi.fn(),
  maybeSingle: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  createSignedUrl: vi.fn(),
}));
const ID = "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11";
const LEA = "0b6b7c1e-1111-4c39-9f0b-0d6b6f0c7a11";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/ia/preparer", () => ({ preparerApresReponse: vi.fn() }));
vi.mock("@/lib/donnees/session", () => ({
  lireProfil: async () => ({ etat: "connecte", profil: { id: "0b6b7c1e-1111-4c39-9f0b-0d6b6f0c7a11" } }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    const suite = { select: () => suite, eq: () => suite, delete: () => suite, maybeSingle, single, insert, update };
    insert.mockReturnValue(suite);
    update.mockReturnValue(suite);
    return { rpc, from: () => suite, storage: { from: () => ({ upload, remove, createSignedUrl }) } };
  },
}));

const saisie = { titre: "Dupont", texte: "Budget", motsCles: [], visibilite: "personnel" };
const envoyer = async (corps: object, { modifier = false, fichier = false } = {}) => {
  const headers: Record<string, string> = { origin: "http://localhost:3000", host: "localhost:3000" };
  let body: BodyInit = JSON.stringify(corps);
  if (fichier) {
    const formulaire = new FormData();
    formulaire.append("saisie", body);
    formulaire.append("fichier", new Blob(["Budget"]), "Dupont.txt");
    body = formulaire;
  } else headers["content-type"] = "application/json";
  const demande = new Request("http://localhost:3000/api/documents", { method: "POST", headers, body });
  const reponse = modifier ? await PUT(demande, { params: Promise.resolve({ id: ID }) }) : await POST(demande);
  return reponse.json();
};
/** Ce que répond chaque fonction de la base. */
const base = (reponses: Record<string, unknown>) =>
  rpc.mockImplementation(async (nom: string) => ({ data: reponses[nom] ?? null, error: null }));
const lecture = async (route: typeof GET | typeof telecharger) =>
  (await route(new Request("http://localhost:3000"), { params: Promise.resolve({ id: ID }) })).json();

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  upload.mockResolvedValue({ data: {}, error: null });
  remove.mockResolvedValue({ data: [{}], error: null });
  single.mockResolvedValue({ data: { id: ID }, error: null });
  maybeSingle.mockResolvedValue({ data: null, error: null });
});

it("ajoute un dossier personnel sans catégorie, ni auteur, ni espace", async () => {
  const pirate = { ...saisie, categorie: ID, auteur_id: "autre", espace_id: "autre" };
  expect(await envoyer(pirate)).toEqual({ etat: "ajoute", id: ID });
  expect(insert).toHaveBeenCalledWith({ titre: "Dupont", texte: "Budget", mots_cles: [], visibilite: "personnel" });
});

it("espace verrouillé : le fichier n'est même pas déposé", async () => {
  base({ etat_espace: { etat: "verrouille" } });
  expect(await envoyer(saisie, { fichier: true })).toEqual({ etat: "verrouille" });
  expect(upload).not.toHaveBeenCalled();
  expect(insert).not.toHaveBeenCalled();
});

it("verrouillé pendant l'envoi : rien n'est ajouté, et le fichier déposé est effacé", async () => {
  base({ etat_espace: { etat: "ouvert", secondes: 5 } });
  single.mockResolvedValue({ data: null, error: { code: "42501" } });
  expect(await envoyer(saisie, { fichier: true })).toEqual({ etat: "verrouille" });
  expect(remove).toHaveBeenCalledWith([upload.mock.calls[0][0]]);
  expect(upload.mock.calls[0][0]).toContain(LEA);
});

it("modifie sans jamais envoyer ni visibilité, ni catégorie", async () => {
  maybeSingle.mockResolvedValue({ data: { id: ID }, error: null });
  expect(await envoyer(saisie, { modifier: true })).toEqual({ etat: "modifie" });
  expect(JSON.parse(JSON.stringify(update.mock.calls[0][0]))).toEqual({ titre: "Dupont", texte: "Budget", mots_cles: [] });
});

it("espace verrouillé : lire, télécharger, modifier, remplacer et supprimer le disent à l'auteur", async () => {
  base({ document_verrouille: true });
  expect(await lecture(GET)).toEqual({ etat: "verrouille" });
  expect(await lecture(telecharger)).toEqual({ etat: "verrouille" });
  expect(await envoyer(saisie, { modifier: true })).toEqual({ etat: "verrouille" });
  expect(await envoyer(saisie, { modifier: true, fichier: true })).toEqual({ etat: "verrouille" });
  expect(await supprimer(ID)).toBe("verrouille");
  expect(upload).not.toHaveBeenCalled();
  expect(createSignedUrl).not.toHaveBeenCalled();
});

it("verrouillé pendant un remplacement : le nouveau fichier est effacé, l'ancien reste", async () => {
  base({ document_verrouille: true });
  maybeSingle.mockResolvedValueOnce({ data: { fichier: "ancien", auteur_id: LEA }, error: null });
  expect(await envoyer(saisie, { modifier: true, fichier: true })).toEqual({ etat: "verrouille" });
  expect(remove.mock.calls).toEqual([[[upload.mock.calls[0][0]]]]);
});

it("pour toute autre personne, le dossier n'existe pas", async () => {
  base({ document_verrouille: false });
  expect(await lecture(GET)).toEqual({ etat: "introuvable" });
  expect(await envoyer(saisie, { modifier: true })).toEqual({ etat: "introuvable" });
  expect(await supprimer(ID)).toBe("introuvable");
});

it("la liste verrouillée n'est pas une liste vide", async () => {
  base({});
  expect(await listerDossiers(20)).toBe("VERROUILLE");
  base({ lister_dossiers_personnels: { total: 0, documents: [] } });
  expect(await listerDossiers(20)).toEqual({ total: 0, documents: [] });
  rpc.mockResolvedValue({ data: null, error: { code: "57014" } });
  expect(await listerDossiers(20)).toBeNull();
});
