import { chargerMoteur } from "./moteur";

export type LecturePdf =
  | { etat: "lu"; texte: string }
  /** `scanne` : aucune lettre ni aucun chiffre. `illisible` : abîmé ou protégé. */
  | { etat: "scanne" | "illisible" | "trop_long" };

type Options = {
  longueurMax: number;
  surPage: (page: number, total: number) => void;
  signal: AbortSignal;
};

/** Lit le texte d'un PDF, page par page. Vide `octets` : en donner une copie. */
export async function lirePdf(
  octets: Uint8Array,
  { longueurMax, surPage, signal }: Options,
): Promise<LecturePdf> {
  // Une coupure du réseau peut empêcher ce chargement : ce n'est pas la faute du PDF.
  const { getDocument, VerbosityLevel } = await chargerMoteur();
  signal.throwIfAborted();
  const ouverture = getDocument({ data: octets, verbosity: VerbosityLevel.ERRORS });
  const arreter = () => void ouverture.destroy();
  signal.addEventListener("abort", arreter);
  try {
    const pdf = await ouverture.promise;
    const pages: string[] = [];
    let longueur = 0;
    for (let numero = 1; numero <= pdf.numPages; numero++) {
      signal.throwIfAborted();
      surPage(numero, pdf.numPages);
      const page = await pdf.getPage(numero);
      const { items } = await page.getTextContent();
      page.cleanup();
      const texte = items
        .map((bout) => ("str" in bout ? bout.str + (bout.hasEOL ? "\n" : "") : ""))
        .join("")
        .trim();
      if (!texte) continue;
      pages.push(texte);
      // Inutile de lire la suite : deux sauts de ligne séparent les pages.
      longueur += texte.length + (pages.length > 1 ? 2 : 0);
      if (longueur > longueurMax) return { etat: "trop_long" };
    }
    // Un PDF abîmé peut contenir des moitiés de caractère, que la base refuse.
    const texte = pages.join("\n\n").toWellFormed();
    return /[\p{L}\p{N}]/u.test(texte) ? { etat: "lu", texte } : { etat: "scanne" };
  } catch {
    signal.throwIfAborted();
    return { etat: "illisible" };
  } finally {
    signal.removeEventListener("abort", arreter);
    void ouverture.destroy();
  }
}
