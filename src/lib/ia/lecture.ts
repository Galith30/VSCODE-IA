import { z } from "zod";

import type { PassageTrouve } from "./consigne";

// Lit la réponse de l'IA pendant qu'elle arrive. Rien n'est montré avant que l'IA ait dit
// « oui » et cité au moins un passage réellement transmis.

export type Lecture =
  | { etat: "repondu"; texte: string; utilises: PassageTrouve[] }
  | { etat: "introuvable" }
  /** Le format demandé n'est pas suivi : rien ne prouve d'où vient ce texte. */
  | { etat: "illisible" };

const schema = z.object({
  trouve: z.boolean(),
  passages: z.array(z.number()),
  reponse: z.string(),
});

/** Le début attendu : un verdict positif, des numéros, puis la réponse qui s'ouvre. */
const DEBUT =
  /^\s*\{\s*"trouve"\s*:\s*true\s*,\s*"passages"\s*:\s*\[([\d\s,]*)\]\s*,\s*"reponse"\s*:\s*"/;

/** Les caractères déjà complets d'un texte JSON encore ouvert. */
function decoderDebut(brut: string): string {
  let fin = 0;
  while (fin < brut.length && brut[fin] !== '"') {
    const taille = brut[fin] !== "\\" ? 1 : brut[fin + 1] === "u" ? 6 : 2;
    if (fin + taille > brut.length) break;
    fin += taille;
  }
  try {
    // Un emoji arrivé à moitié attend son autre moitié.
    return (JSON.parse(`"${brut.slice(0, fin)}"`) as string).replace(/[\uD800-\uDBFF]$/, "");
  } catch {
    return "";
  }
}

/** Les passages que l'IA dit utiliser. Un numéro jamais transmis est écarté (INV-19). */
const choisir = (passages: PassageTrouve[], numeros: number[]) =>
  passages.filter((_, rang) => numeros.includes(rang + 1));

export function creerLecture(passages: PassageTrouve[], surTexte: (texte: string) => void) {
  let brut = "";
  let ecrit = "";
  /** Connus dès que le début est conforme et que ses sources sont vérifiées. */
  let verifies: PassageTrouve[] | null = null;
  let debut = 0;

  const ecrire = (texte: string) => {
    const suite = texte.slice(ecrit.length);
    if (!suite) return;
    ecrit = texte;
    surTexte(suite);
  };

  return {
    ajouter(morceau: string) {
      brut += morceau;
      if (!verifies) {
        const trouve = DEBUT.exec(brut);
        if (!trouve) return;
        const utilises = choisir(passages, trouve[1].split(",").map(Number));
        if (!utilises.length) return;
        verifies = utilises;
        debut = trouve[0].length;
      }
      ecrire(decoderDebut(brut.slice(debut)).trimStart());
    },

    /** La réponse est arrivée en entier : elle est relue d'un bloc. */
    finir(): Lecture {
      let objet: unknown;
      try {
        objet = JSON.parse(brut);
      } catch {
        return { etat: "illisible" };
      }
      const lue = schema.safeParse(objet);
      if (!lue.success) return { etat: "illisible" };
      const { trouve, passages: numeros, reponse } = lue.data;
      const utilises = trouve ? choisir(passages, numeros) : [];
      if (!utilises.length) {
        // Un début déjà montré n'est jamais remplacé par l'aveu.
        return { etat: ecrit ? "illisible" : "introuvable" };
      }
      const texte = reponse.trimStart();
      const conforme =
        !verifies ||
        (texte.startsWith(ecrit) && utilises.length === verifies.length &&
          utilises.every((passage, rang) => passage === verifies![rang]));
      if (!texte || !conforme) return { etat: "illisible" };
      ecrire(texte);
      return { etat: "repondu", texte: texte.trimEnd(), utilises };
    },
  };
}
