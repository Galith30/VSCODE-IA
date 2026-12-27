// Les règles d'un fichier importé. Elles servent dans le navigateur, avant tout
// envoi, et sur le serveur. L'espace de stockage les vérifie encore (migration 0007).

/** Les noms de format sont aussi ceux de la base, et la fin du nom du fichier gardé. */
export const TYPES_FICHIER = {
  pdf: "application/pdf",
  txt: "text/plain",
  md: "text/markdown",
} as const;
export type FormatFichier = keyof typeof TYPES_FICHIER;

/** 20 Mo, comptés comme Windows et Supabase. */
export const TAILLE_MAX_FICHIER = 20 * 1024 * 1024;

export const MESSAGE_FORMAT =
  "Ce format n'est pas accepté. Choisissez un fichier PDF, TXT ou Markdown.";
export const MESSAGE_TROP_LOURD = "Ce fichier dépasse 20 Mo.";
export const MESSAGE_FICHIER_VIDE = "Ce fichier ne contient aucun texte.";
export const MESSAGE_FICHIER_ILLISIBLE =
  "Ce fichier n'a pas pu être lu. Vérifiez qu'il s'ouvre sur votre ordinateur, ou collez le texte.";
export const MESSAGE_PDF_ILLISIBLE =
  "Ce PDF n'a pas pu être lu. Vérifiez qu'il s'ouvre sur votre ordinateur, ou collez le texte.";
export const MESSAGE_PDF_SCANNE =
  "Ce PDF ne contient pas de texte lisible (c'est sans doute une image scannée). Ajoutez un PDF texte ou collez le texte.";

/** Le type annoncé par le navigateur varie d'un ordinateur à l'autre : on lit le nom. */
export function formatDuNom(nom: string): FormatFichier | null {
  const fin = /\.([^.]+)$/.exec(nom)?.[1].toLowerCase();
  if (fin === "pdf" || fin === "txt" || fin === "md") return fin;
  return fin === "markdown" ? "md" : null;
}

/** Ce qui se vérifie sans ouvrir le fichier. */
export function controlerFichier({
  name,
  size,
}: Pick<File, "name" | "size">):
  | { format: FormatFichier; erreur?: undefined }
  | { format?: undefined; erreur: string } {
  const format = formatDuNom(name);
  if (!format) return { erreur: MESSAGE_FORMAT };
  if (size > TAILLE_MAX_FICHIER) return { erreur: MESSAGE_TROP_LOURD };
  return { format };
}

/** Un vrai PDF porte cette marque dans ses 1 024 premiers octets. */
export function commenceCommeUnPdf(octets: Uint8Array): boolean {
  return new TextDecoder("latin1").decode(octets.subarray(0, 1024)).includes("%PDF-");
}

/**
 * Lit un fichier TXT ou Markdown : en UTF-8, en UTF-16 s'il l'annonce, sinon avec
 * l'ancien codage de Windows, encore courant. `null` : ce n'est pas du texte.
 */
export function decoderTexte(octets: Uint8Array): string | null {
  const decoder = (codage: string, strict = false) =>
    new TextDecoder(codage, { fatal: strict }).decode(octets);

  let texte: string;
  if (octets[0] === 0xff && octets[1] === 0xfe) texte = decoder("utf-16le");
  else if (octets[0] === 0xfe && octets[1] === 0xff) texte = decoder("utf-16be");
  else {
    try {
      texte = decoder("utf-8", true);
    } catch {
      texte = decoder("windows-1252");
    }
  }
  // Un texte ne contient jamais ce caractère ; un fichier Word renommé, si.
  return texte.includes("\0") ? null : texte;
}

/** « 340 Ko » ou « 2,4 Mo ». */
export function formaterTaille(octets: number): string {
  const ko = octets / 1024;
  const [valeur, unite] = ko < 1024 ? [Math.ceil(ko), "Ko"] : [ko / 1024, "Mo"];
  return `${valeur.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} ${unite}`;
}
