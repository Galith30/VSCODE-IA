import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

// Dans l'application, webpack fournit le lecteur à part ; ici, pdf.js lit lui-même.
vi.mock("@/lib/pdf/moteur", () => ({
  chargerMoteur: () => import("pdfjs-dist/legacy/build/pdf.mjs"),
}));

import {
  MESSAGE_FICHIER_ILLISIBLE,
  MESSAGE_FICHIER_VIDE,
  MESSAGE_FORMAT,
  MESSAGE_PDF_ILLISIBLE,
  MESSAGE_PDF_SCANNE,
  MESSAGE_TROP_LOURD,
  TAILLE_MAX_FICHIER,
  controlerFichier,
  formaterTaille,
  nettoyerNomFichier,
} from "@/lib/documents/fichiers";
import { lireFichier } from "@/lib/documents/lire-fichier";
import { MESSAGE_TROP_LONG, titreDuFichier } from "@/lib/documents/saisie";
import { lirePdf } from "@/lib/pdf/lire-pdf";

const octets = (nom: string) =>
  new Uint8Array(readFileSync(`docs/exemples-import/${nom}`));
const lire = (contenu: BlobPart, nom: string) =>
  lireFichier(new File([contenu], nom), new AbortController().signal, () => {});
const erreur = async (contenu: BlobPart, nom: string) => {
  const lecture = await lire(contenu, nom);
  return lecture.lu ? "accepté" : lecture.erreur;
};

describe("un fichier avant de l'ouvrir", () => {
  it("accepte PDF, TXT et Markdown, et refuse le reste", () => {
    const format = (name: string) => controlerFichier({ name, size: 1 }).format;
    expect(["a.PDF", "a.b.txt", "a.md", "a.markdown"].map(format)).toEqual([
      "pdf",
      "txt",
      "md",
      "md",
    ]);
    for (const name of ["note.docx", "sans-format", "image.pdf.png", "pdf"]) {
      expect(controlerFichier({ name, size: 1 }).erreur).toBe(MESSAGE_FORMAT);
    }
  });

  it("refuse au-delà de 20 Mo exactement", () => {
    expect(controlerFichier({ name: "a.pdf", size: TAILLE_MAX_FICHIER }).format).toBe("pdf");
    expect(controlerFichier({ name: "a.pdf", size: TAILLE_MAX_FICHIER + 1 }).erreur).toBe(
      MESSAGE_TROP_LOURD,
    );
    expect(MESSAGE_TROP_LOURD).toBe("Ce fichier dépasse 20 Mo.");
  });

  it("garde le nom d'origine, sans dossier ni signe invisible", () => {
    expect(nettoyerNomFichier("Congés et absences.txt")).toBe("Congés et absences.txt");
    expect(nettoyerNomFichier("../a\\b.pdf")).toBe("..-a-b.pdf");
    // Ce signe afficherait « facturefdp.exe » à l'envers.
    expect(nettoyerNomFichier("facture\u202Eexe\n.pdf")).toBe("factureexe.pdf");
    expect(nettoyerNomFichier(`${"a".repeat(300)}.markdown`)).toBe(`${"a".repeat(200)}.markdown`);
    expect(nettoyerNomFichier(`${"a".repeat(199)}😀.md`).isWellFormed()).toBe(true);
  });

  it("propose le nom du fichier comme titre, et donne sa taille", () => {
    expect(titreDuFichier("Congés  2027.v2.pdf")).toBe("Congés 2027.v2");
    // Un Mac écrit « é » en deux signes.
    expect(titreDuFichier("e\u0301te\u0301.txt")).toBe("été");
    expect(titreDuFichier(`${"a".repeat(200)}.md`)).toHaveLength(150);
    expect(titreDuFichier(`${"a".repeat(149)}😀.md`)).toBe("a".repeat(149));
    expect(formaterTaille(1)).toBe("1 Ko");
    expect(formaterTaille(2.4 * 1024 * 1024)).toBe("2,4 Mo");
  });
});

describe("un fichier TXT ou Markdown", () => {
  it("garde les accents, quel que soit le codage", async () => {
    const attendu = "Été : 20 €\nfin";
    const utf16 = new Uint8Array([
      0xff,
      0xfe,
      ...new Uint8Array(Uint16Array.from(attendu, (c) => c.charCodeAt(0)).buffer),
    ]);
    const windows = Uint8Array.from([...attendu], (c) =>
      c === "€" ? 0x80 : c.charCodeAt(0),
    );
    for (const contenu of [attendu.replace("\n", "\r\n"), `\ufeff${attendu}`, utf16, windows]) {
      expect((await lire(contenu, "a.txt")).lu?.texte).toBe(attendu);
    }
  });

  it("lit les deux exemples et garde la copie exacte de l'original", async () => {
    const original = octets("acceptes/Accueillir un nouveau client.md");
    const { lu } = await lire(original, "Accueil.md");
    expect(lu).toMatchObject({ format: "md", nom: "Accueil.md" });
    expect(lu?.texte).toContain("# Accueillir un nouveau client\n");
    expect(new Uint8Array(await lu!.contenu.arrayBuffer())).toEqual(original);
    expect((await lire(octets("acceptes/Congés et absences.txt"), "a.txt")).lu?.texte).toContain(
      "arrêt maladie",
    );
  });

  it("refuse un fichier vide, trop long, ou un Word renommé", async () => {
    expect(await erreur(" \r\n ", "a.txt")).toBe(MESSAGE_FICHIER_VIDE);
    expect(await erreur("", "a.md")).toBe(MESSAGE_FICHIER_VIDE);
    expect(await erreur(octets("refuses/Trop long.txt"), "a.txt")).toBe(MESSAGE_TROP_LONG);
    expect(await erreur("a".repeat(500_000), "a.txt")).toBe("accepté");
    expect(await erreur(octets("refuses/Note Word.docx"), "a.txt")).toBe(MESSAGE_FORMAT);
  });

  it("explique un fichier qui ne s'ouvre plus", async () => {
    const parti = new File(["a"], "a.txt");
    parti.arrayBuffer = () => Promise.reject(new Error("NotReadableError"));
    expect(await lireFichier(parti, new AbortController().signal, () => {})).toEqual({
      erreur: MESSAGE_FICHIER_ILLISIBLE,
    });
  });
});

describe("un PDF", () => {
  const options = { longueurMax: 500_000, surPage: () => {}, signal: new AbortController().signal };
  const guide = "acceptes/Guide de facturation.pdf";

  it("donne son texte, ses lignes et ses pages, et garde l'original intact", async () => {
    const pages: string[] = [];
    const original = octets(guide);
    const { lu } = await lireFichier(
      new File([original], "Guide.pdf"),
      new AbortController().signal,
      (page, total) => pages.push(`${page}/${total}`),
    );
    expect(pages).toEqual(["1/3", "2/3", "3/3"]);
    expect(lu?.texte).toContain("Guide de facturation (exemple inventé)\n");
    expect(lu?.texte).toMatch(/séparées\.\n\nEnvoyer la facture\n/);
    expect(lu?.texte).toContain("À J+45, appeler le client et noter sa réponse.");
    expect(new Uint8Array(await lu!.contenu.arrayBuffer())).toEqual(original);
  });

  it("refuse un scan, un PDF protégé et un PDF abîmé, chacun avec sa raison", async () => {
    expect(await erreur(octets("refuses/PDF scanné (une image).pdf"), "a.pdf")).toBe(MESSAGE_PDF_SCANNE);
    expect(await erreur(octets("refuses/PDF protégé par un mot de passe.pdf"), "a.pdf")).toBe(
      MESSAGE_PDF_ILLISIBLE,
    );
    expect(await erreur(octets("refuses/PDF abîmé.pdf"), "a.pdf")).toBe(MESSAGE_PDF_ILLISIBLE);
    expect(await erreur("du texte", "a.pdf")).toBe(MESSAGE_PDF_ILLISIBLE);
  });

  it("s'arrête dès que le texte est trop long", async () => {
    const pages: number[] = [];
    const lecture = await lirePdf(octets(guide), {
      ...options,
      longueurMax: 100,
      surPage: (page) => pages.push(page),
    });
    expect(lecture).toEqual({ etat: "trop_long" });
    expect(pages).toEqual([1]);
  });

  it("abandonne la lecture si un autre fichier est choisi", async () => {
    const abandon = new AbortController();
    const lecture = lirePdf(octets(guide), {
      ...options,
      signal: abandon.signal,
      surPage: () => abandon.abort(),
    });
    await expect(lecture).rejects.toThrow();
  });
});
