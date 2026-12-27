import { lirePdf } from "@/lib/pdf/lire-pdf";

import {
  MESSAGE_FICHIER_ILLISIBLE,
  MESSAGE_FICHIER_VIDE,
  MESSAGE_FORMAT,
  MESSAGE_PDF_ILLISIBLE,
  MESSAGE_PDF_SCANNE,
  commenceCommeUnPdf,
  controlerFichier,
  decoderTexte,
  type FormatFichier,
} from "./fichiers";
import { LONGUEUR_MAX_TEXTE, MESSAGE_TROP_LONG, nettoyerTexte } from "./saisie";

const REFUS_PDF = {
  illisible: MESSAGE_PDF_ILLISIBLE,
  scanne: MESSAGE_PDF_SCANNE,
  trop_long: MESSAGE_TROP_LONG,
};

/** Un fichier accepté, avec son texte. `contenu` est la copie exacte de l'original. */
export type FichierLu = {
  nom: string;
  format: FormatFichier;
  contenu: Blob;
  texte: string;
};
export type LectureFichier = { lu: FichierLu } | { lu?: undefined; erreur: string };

/**
 * Lit un fichier dans le navigateur : rien n'est envoyé. S'arrête par une erreur
 * si `signal` est abandonné, quand un autre fichier est choisi entre-temps.
 */
export async function lireFichier(
  fichier: File,
  signal: AbortSignal,
  surPage: (page: number, total: number) => void,
): Promise<LectureFichier> {
  const { format, erreur } = controlerFichier(fichier);
  if (!format) return { erreur };

  let octets: Uint8Array<ArrayBuffer>;
  try {
    octets = new Uint8Array(await fichier.arrayBuffer());
  } catch {
    // Déplacé, supprimé, ou pas encore téléchargé d'un dossier en ligne.
    return { erreur: MESSAGE_FICHIER_ILLISIBLE };
  }
  signal.throwIfAborted();
  const contenu = new Blob([octets]);

  let texte: string;
  if (format === "pdf") {
    if (!commenceCommeUnPdf(octets)) return { erreur: MESSAGE_PDF_ILLISIBLE };
    let lecture;
    try {
      lecture = await lirePdf(octets, {
        longueurMax: LONGUEUR_MAX_TEXTE,
        surPage,
        signal,
      });
    } catch {
      signal.throwIfAborted();
      return {
        erreur: "La lecture des PDF n'a pas pu démarrer. Vérifiez votre connexion puis réessayez.",
      };
    }
    if (lecture.etat !== "lu") return { erreur: REFUS_PDF[lecture.etat] };
    texte = lecture.texte;
  } else {
    const decode = decoderTexte(octets);
    if (decode === null) return { erreur: MESSAGE_FORMAT };
    texte = nettoyerTexte(decode);
    if (!/\S/.test(texte)) return { erreur: MESSAGE_FICHIER_VIDE };
    if (texte.length > LONGUEUR_MAX_TEXTE) return { erreur: MESSAGE_TROP_LONG };
  }
  return { lu: { nom: fichier.name, format, contenu, texte } };
}
