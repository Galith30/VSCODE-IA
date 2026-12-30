import { beforeEach, expect, it, vi } from "vitest";

import { GET as telecharger } from "@/app/api/documents/[id]/fichier/route";
import { GET } from "@/app/api/documents/[id]/route";
import { POST } from "@/app/api/documents/route";
import { listerDocuments } from "@/lib/donnees/documents";

const { rpc, insert, single, lireProfil, upload, remove, createSignedUrl, maybeSingle } = vi.hoisted(() => ({
  rpc: vi.fn(),
  insert: vi.fn(),
  single: vi.fn(),
  lireProfil: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  createSignedUrl: vi.fn(),
  maybeSingle: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/ia/preparer", () => ({ preparerApresReponse: vi.fn() }));
vi.mock("@/lib/donnees/session", () => ({ lireProfil }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    const lecture = { select: () => lecture, eq: () => lecture, maybeSingle };
    return {
      rpc,
      from: () => ({ insert, ...lecture }),
      storage: { from: () => ({ upload, createSignedUrl, remove }) },
    };
  },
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
const LEA = "0b6b7c1e-1111-4c39-9f0b-0d6b6f0c7a11";
const envoyerFichier = async (
  contenu: BlobPart,
  nom: string,
  { origine = "http://localhost:3000", corps = JSON.stringify(saisie) } = {},
) => {
  const formulaire = new FormData();
  formulaire.append("saisie", corps);
  formulaire.append("fichier", new Blob([contenu]), nom);
  const reponse = await POST(
    new Request("http://localhost:3000/api/documents", {
      method: "POST",
      headers: { origin: origine, host: "localhost:3000" },
      body: formulaire,
    }),
  );
  return { statut: reponse.status, corps: reponse.ok ? await reponse.json() : null };
};
const lien = async (id: string) =>
  (
    await telecharger(new Request("http://localhost:3000"), {
      params: Promise.resolve({ id }),
    })
  ).json();
const lire = async (id: string) =>
  (await GET(new Request("http://localhost:3000"), { params: Promise.resolve({ id }) })).json();

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  lireProfil.mockResolvedValue({ etat: "connecte", profil: { id: LEA } });
  upload.mockResolvedValue({ data: {}, error: null });
  insert.mockReturnValue({ select: () => ({ single }) });
  single.mockResolvedValue({ data: { id: ID }, error: null });
});

it("ajoute un document sans envoyer ni auteur, ni date, ni visibilité", async () => {
  const pirate = { ...saisie, auteur_id: "autre", visibilite: "public", espace_id: "autre", ajoute_le: "2000-01-01" };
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
  // La base dit aussi si ce document est à la personne, mais verrouillé.
  expect(rpc.mock.calls.map(([nom]) => nom)).toEqual(["lire_document", "document_verrouille"]);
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
  expect(await listerDocuments({ recherche: "", categorie: null, lesMiens: false, nombre: 20 })).toBeNull();
});

it("dépose le fichier dans le dossier de la personne connectée, puis ajoute le document", async () => {
  const { corps } = await envoyerFichier("%PDF-1.7 …", "../autre/../../x.PDF");
  expect(corps).toEqual({ etat: "ajoute", id: ID });
  const [chemin, octets, options] = upload.mock.calls[0];
  expect(chemin).toMatch(new RegExp(`^${LEA}/[0-9a-f-]{36}\\.pdf$`));
  expect(octets.byteLength).toBeGreaterThan(8);
  expect(options).toEqual({ contentType: "application/pdf" });
  expect(insert).toHaveBeenCalledWith(
    expect.objectContaining({ format: "pdf", fichier: chemin, nom_fichier: "..-autre-..-..-x.PDF", texte: "J+35" }),
  );
});

it("revérifie le fichier, l'origine et la session avant de déposer", async () => {
  expect((await envoyerFichier("PK", "note.docx")).corps).toMatchObject({
    etat: "refuse",
    erreurs: { fichier: expect.stringContaining("PDF, TXT ou Markdown") },
  });
  for (const [contenu, nom] of [["<html>", "a.pdf"], ["PK\u0003\0", "word.txt"], ["", "vide.md"]]) {
    expect((await envoyerFichier(contenu, nom)).corps).toMatchObject({
      etat: "refuse",
      erreurs: { fichier: expect.any(String) },
    });
  }
  expect((await envoyerFichier(new Uint8Array(20 * 1024 * 1024 + 1), "a.txt")).corps).toEqual({
    etat: "refuse",
    erreurs: { fichier: "Ce fichier dépasse 20 Mo." },
  });
  expect((await envoyerFichier("a", "a.txt", { origine: "https://autre.example" })).statut).toBe(403);
  expect((await envoyerFichier("a", "a.txt", { corps: "pas du JSON" })).statut).toBe(400);
  lireProfil.mockResolvedValue({ etat: "expiree" });
  expect((await envoyerFichier("a", "a.txt")).corps).toEqual({ etat: "session_expiree" });
  expect(upload).not.toHaveBeenCalled();
  expect(insert).not.toHaveBeenCalled();
});

it("n'ajoute pas de document si le dépôt du fichier échoue", async () => {
  upload.mockResolvedValue({ data: null, error: { status: 403, message: "secret" } });
  expect((await envoyerFichier("a", "a.txt")).corps).toEqual({ etat: "panne" });
  expect(insert).not.toHaveBeenCalled();
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("secret");
});

const complet = {
  id: ID, titre: "Congés d'été & tarifs 2026/2027 ?", texte: "J+35", format: "pdf", nom_fichier: null, auteur: "Karim",
  categorie: { id: ID, nom: "Facturation" }, mots_cles: [], visibilite: "partage", ajoute_le: "2026-12-27T10:00:00Z", modifiable: false,
  modifie_par: null, modifie_le: null,
};
const lu = (changement: object = {}) => rpc.mockResolvedValue({ data: { ...complet, ...changement }, error: null });

it("rend un lien de 60 secondes, avec le nom d'origine ou, sans lui, le titre", async () => {
  createSignedUrl.mockResolvedValue({ data: { signedUrl: "https://lien.example/f?token=x" }, error: null });
  for (const [document, nom] of [
    [{ nom_fichier: "Congés et absences.markdown", format: "md" }, "Congés et absences.markdown"],
    [{}, "Congés d’été & tarifs 2026-2027 -.pdf"],
    [{ titre: "Accueil", format: "txt" }, "Accueil.txt"],
    // Écrit sans passer par l'écran : ce signe afficherait la fin à l'envers.
    [{ nom_fichier: "facture\u202Efdp.txt", format: "txt" }, "facturefdp.txt"],
  ] as const) {
    lu(document);
    maybeSingle.mockResolvedValue({ data: { ...complet, ...document, fichier: "f" }, error: null });
    const { etat, adresse } = await lien(ID);
    expect(etat).toBe("pret");
    // Lu une seule fois, comme le fait Supabase.
    expect(Object.fromEntries(new URL(adresse).searchParams)).toEqual({ token: "x", download: nom });
  }
  expect(createSignedUrl).toHaveBeenCalledWith("f", 60);
});

it("rend un texte collé avec son titre, sans lien", async () => {
  lu({ format: "texte", titre: "Relances 1/2" });
  expect(await lien(ID)).toEqual({ etat: "texte", nom: "Relances 1-2.txt", texte: "J+35" });
  expect(createSignedUrl).not.toHaveBeenCalled();
});

it("ne rend rien sans session, sans droit de lire ou en panne", async () => {
  rpc.mockResolvedValue({ data: null, error: null });
  expect(await lien(ID)).toEqual({ etat: "introuvable" });
  expect(await lien("nimporte")).toEqual({ etat: "introuvable" });
  lireProfil.mockResolvedValue({ etat: "absente" });
  expect(await lien(ID)).toEqual({ etat: "session_expiree" });
  expect(createSignedUrl).not.toHaveBeenCalled();
  lireProfil.mockResolvedValue({ etat: "connecte" });
  lu();
  maybeSingle.mockResolvedValue({ data: { fichier: "f" }, error: null });
  createSignedUrl.mockResolvedValue({ data: null, error: { status: 404 } });
  expect(await lien(ID)).toEqual({ etat: "panne" });
});
