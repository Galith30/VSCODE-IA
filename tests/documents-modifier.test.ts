import { beforeEach, expect, it, vi } from "vitest";

import { supprimer } from "@/app/(application)/documents/actions";
import { PUT } from "@/app/api/documents/[id]/route";

type Reponse = { data: unknown; error: { code?: string; status?: number; message?: string } | null };

const { lireProfil, upload, remove, demandes, reponses } = vi.hoisted(() => ({
  lireProfil: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  /** Chaque demande à la base : l'action, ses valeurs et ses conditions. */
  demandes: [] as { action: string; valeurs?: object; conditions: unknown[][] }[],
  /** Les réponses de la base, dans l'ordre. */
  reponses: [] as Reponse[],
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/ia/preparer", () => ({ preparerApresReponse: vi.fn() }));
vi.mock("@/lib/donnees/session", () => ({ lireProfil }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    // Ce document n'est pas un dossier personnel verrouillé.
    rpc: async () => ({ data: false, error: null }),
    from: () => {
      const demande = { action: "lire", conditions: [] as unknown[][] } as (typeof demandes)[number];
      demandes.push(demande);
      const suite = {
        select: () => suite,
        update: (valeurs: object) => (Object.assign(demande, { action: "modifier", valeurs }), suite),
        delete: () => (Object.assign(demande, { action: "supprimer" }), suite),
        eq: (...condition: unknown[]) => (demande.conditions.push(condition), suite),
        maybeSingle: async () => reponses.shift(),
      };
      return suite;
    },
    storage: { from: () => ({ upload, remove }) },
  }),
}));

const ID = "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11";
const LEA = "0b6b7c1e-1111-4c39-9f0b-0d6b6f0c7a11";
const ANCIEN = `${LEA}/11111111-1111-4111-8111-111111111111.pdf`;
const saisie = { titre: "Relances", texte: "J+35", categorie: ID, motsCles: ["tva"] };
const trouve = { data: { id: ID }, error: null };

async function modifier(
  corps: unknown,
  { id = ID, fichier, origine = "http://localhost:3000" }: { id?: string; fichier?: [BlobPart, string]; origine?: string } = {},
) {
  let body: BodyInit = JSON.stringify(corps);
  const headers: Record<string, string> = { origin: origine, host: "localhost:3000" };
  if (fichier) {
    const formulaire = new FormData();
    formulaire.append("saisie", body);
    formulaire.append("fichier", new Blob([fichier[0]]), fichier[1]);
    body = formulaire;
  } else headers["content-type"] = "application/json";
  const reponse = await PUT(
    new Request(`http://localhost:3000/api/documents/${id}`, { method: "PUT", headers, body }),
    { params: Promise.resolve({ id }) },
  );
  return reponse.ok ? reponse.json() : reponse.status;
}

beforeEach(() => {
  vi.resetAllMocks();
  demandes.length = reponses.length = 0;
  vi.spyOn(console, "error").mockImplementation(() => {});
  lireProfil.mockResolvedValue({ etat: "connecte", profil: { id: LEA } });
  upload.mockResolvedValue({ data: {}, error: null });
  remove.mockResolvedValue({ data: [{}], error: null });
});

it("modifie un texte collé, sans envoyer ni auteur, ni date, ni version", async () => {
  reponses.push(trouve);
  const pirate = { ...saisie, auteur_id: "autre", visibilite: "public", ajoute_le: "2000", version: 9, fichier: "x" };
  expect(await modifier(pirate)).toEqual({ etat: "modifie" });
  expect(demandes).toEqual([
    {
      action: "modifier",
      valeurs: { titre: "Relances", texte: "J+35", categorie_id: ID, mots_cles: ["tva"] },
      // Le texte d'un PDF ne change pas sans son fichier.
      conditions: [["id", ID], ["format", "texte"]],
    },
  ]);
  expect(remove).not.toHaveBeenCalled();
});

it("garde le fichier et son texte s'il n'est pas remplacé", async () => {
  reponses.push(trouve);
  const { texte, ...sansTexte } = saisie;
  expect(texte).toBeTruthy();
  expect(await modifier(sansTexte)).toEqual({ etat: "modifie" });
  expect(demandes[0].valeurs).toEqual({ titre: "Relances", categorie_id: ID, mots_cles: ["tva"] });
  expect(demandes[0].conditions).toEqual([["id", ID]]);
});

it("revérifie la saisie, l'origine et la session avant d'écrire", async () => {
  expect(await modifier({ ...saisie, texte: " " })).toMatchObject({ etat: "refuse", erreurs: { texte: expect.any(String) } });
  expect(await modifier({ ...saisie, titre: " ", categorie: "x" })).toMatchObject({
    erreurs: { titre: expect.any(String), categorie: expect.any(String) },
  });
  expect(await modifier(saisie, { origine: "https://autre.example" })).toBe(403);
  expect(await modifier(saisie, { id: "nimporte" })).toEqual({ etat: "introuvable" });
  lireProfil.mockResolvedValue({ etat: "expiree" });
  expect(await modifier(saisie)).toEqual({ etat: "session_expiree" });
  expect(demandes).toEqual([]);
});

it("répond « introuvable » pour le document d'un collègue", async () => {
  reponses.push({ data: null, error: null });
  expect(await modifier(saisie)).toEqual({ etat: "introuvable" });
  // Avec un fichier : refusé avant de le déposer.
  reponses.push({ data: null, error: null });
  expect(await modifier(saisie, { fichier: ["%PDF-1.7", "a.pdf"] })).toEqual({ etat: "introuvable" });
  // Un document partagé se lit : c'est l'auteur qui décide.
  reponses.push({ data: { fichier: ANCIEN, auteur_id: "karim" }, error: null });
  expect(await modifier(saisie, { fichier: ["%PDF-1.7", "a.pdf"] })).toEqual({ etat: "introuvable" });
  expect(upload).not.toHaveBeenCalled();
});

it("l'administrateur remplace le fichier d'un collègue, dans le dossier de l'auteur", async () => {
  lireProfil.mockResolvedValue({ etat: "connecte", profil: { id: "chef", role: "administrateur" } });
  reponses.push({ data: { fichier: ANCIEN, auteur_id: LEA }, error: null }, trouve);
  expect(await modifier(saisie, { fichier: ["Un texte", "note.txt"] })).toEqual({ etat: "modifie" });
  expect(upload.mock.calls[0][0]).toMatch(new RegExp(`^${LEA}/`));
  expect(JSON.stringify(demandes[1].valeurs)).not.toContain("auteur");
  expect(remove).toHaveBeenCalledWith([ANCIEN]);
});

it("remplace le fichier, puis efface l'ancien", async () => {
  reponses.push({ data: { fichier: ANCIEN, auteur_id: LEA }, error: null }, trouve);
  remove.mockImplementation(async () => {
    expect(demandes).toHaveLength(2);
    return { data: [{}], error: null };
  });
  expect(await modifier(saisie, { fichier: ["Un texte", "note.txt"] })).toEqual({ etat: "modifie" });
  const [nouveau] = upload.mock.calls[0];
  expect(nouveau).toMatch(new RegExp(`^${LEA}/[0-9a-f-]{36}\\.txt$`));
  expect(demandes[1].valeurs).toMatchObject({ format: "txt", fichier: nouveau, nom_fichier: "note.txt", texte: "J+35" });
  expect(demandes[1].conditions).toEqual([["id", ID], ["fichier", ANCIEN]]);
  expect(remove.mock.calls).toEqual([[[ANCIEN]]]);
});

it("un remplacement refusé garde l'ancien fichier et efface le nouveau", async () => {
  for (const [echec, attendu] of [
    [{ data: null, error: { code: "23503", message: "secret" } }, { etat: "refuse", erreurs: { categorie: "Choisissez une catégorie." } }],
    [{ data: null, error: { code: "XX000", message: "secret" } }, { etat: "panne" }],
    // Remplacé dans un autre onglet au même moment.
    [{ data: null, error: null }, { etat: "panne" }],
  ] as [Reponse, object][]) {
    upload.mockClear();
    remove.mockClear();
    reponses.push({ data: { fichier: ANCIEN, auteur_id: LEA }, error: null }, echec);
    expect(await modifier(saisie, { fichier: ["Un texte", "note.txt"] })).toEqual(attendu);
    expect(remove.mock.calls).toEqual([[[upload.mock.calls[0][0]]]]);
  }
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("secret");
});

it("refuse un mauvais fichier, et un dépôt raté ne change rien", async () => {
  expect(await modifier(saisie, { fichier: ["PK", "note.docx"] })).toMatchObject({ etat: "refuse", erreurs: { fichier: expect.any(String) } });
  // Avec un fichier, son texte est obligatoire.
  expect(await modifier({ ...saisie, texte: undefined }, { fichier: ["a", "a.txt"] })).toMatchObject({ etat: "refuse" });
  expect(demandes).toEqual([]);
  upload.mockResolvedValue({ data: null, error: { status: 500 } });
  reponses.push({ data: { fichier: ANCIEN, auteur_id: LEA }, error: null });
  expect(await modifier(saisie, { fichier: ["a", "a.txt"] })).toEqual({ etat: "panne" });
  expect(demandes).toHaveLength(1);
  expect(remove).not.toHaveBeenCalled();
});

it("supprime le document, puis son fichier", async () => {
  reponses.push({ data: { fichier: ANCIEN, auteur_id: LEA }, error: null });
  expect(await supprimer(ID)).toBe("supprime");
  expect(demandes).toEqual([{ action: "supprimer", conditions: [["id", ID]] }]);
  expect(remove).toHaveBeenCalledWith([ANCIEN]);
  remove.mockClear();
  reponses.push({ data: { fichier: null }, error: null });
  expect(await supprimer(ID)).toBe("supprime");
  expect(remove).not.toHaveBeenCalled();
});

it("un fichier resté en place est noté, sans son nom : le document est bien supprimé", async () => {
  for (const echec of [{ data: [], error: null }, { data: null, error: { status: 500 } }]) {
    remove.mockResolvedValue(echec);
    reponses.push({ data: { fichier: ANCIEN, auteur_id: LEA }, error: null });
    expect(await supprimer(ID)).toBe("supprime");
  }
  const notes = vi.mocked(console.error).mock.calls.flat().join();
  expect(notes).toContain("effacer un fichier");
  expect(notes).not.toContain(ANCIEN);
});

it("ne supprime rien sans session, pour un collègue ou en panne", async () => {
  expect(await supprimer("nimporte")).toBe("introuvable");
  lireProfil.mockResolvedValueOnce({ etat: "absente" });
  expect(await supprimer(ID)).toBe("session_expiree");
  lireProfil.mockResolvedValueOnce({ etat: "panne" });
  expect(await supprimer(ID)).toBe("panne");
  expect(demandes).toEqual([]);
  reponses.push({ data: null, error: null }, { data: null, error: { code: "57014" } });
  expect(await supprimer(ID)).toBe("introuvable");
  expect(await supprimer(ID)).toBe("panne");
  expect(remove).not.toHaveBeenCalled();
});
