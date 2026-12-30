import { REPETITION, TAILLE_PASSAGE } from "./reglages";

/** Où couper, du meilleur endroit au moins bon : paragraphe, ligne, phrase, mot. */
const COUPURES = [/\n\s*\n/g, /\n/g, /[.!?…]\s/g, /\s/g];

/** La meilleure coupure entre `min` et `max`, ou `max` si le texte n'en a aucune. */
function trouverCoupure(texte: string, min: number, max: number): number {
  const zone = texte.slice(min, max);
  for (const coupure of COUPURES) {
    const derniere = [...zone.matchAll(coupure)].at(-1);
    if (derniere) return min + derniere.index + derniere[0].length;
  }
  return eviterMoitie(texte, max);
}

/** Un emoji compte pour deux caractères : on ne le coupe pas en son milieu. */
const eviterMoitie = (texte: string, rang: number) =>
  /[\uDC00-\uDFFF]/.test(texte[rang] ?? "") ? rang - 1 : rang;

/**
 * Découpe un texte en passages de `TAILLE_PASSAGE` caractères au plus, dans l'ordre. Un
 * passage reprend la fin du précédent : une idée à cheval sur deux passages reste entière.
 */
export function decouper(texte: string): string[] {
  const passages: string[] = [];
  let debut = 0;
  while (debut < texte.length) {
    const limite = debut + TAILLE_PASSAGE;
    const fin =
      limite >= texte.length
        ? texte.length
        : trouverCoupure(texte, debut + TAILLE_PASSAGE / 2, limite);
    const passage = texte.slice(debut, fin).trim();
    if (passage) passages.push(passage);
    if (fin === texte.length) break;
    // La reprise commence au début d'un mot, s'il y en a un.
    const reprise = texte.slice(fin - REPETITION, fin).search(/\s\S/);
    debut =
      reprise < 0
        ? eviterMoitie(texte, fin - REPETITION)
        : fin - REPETITION + reprise + 1;
  }
  return passages;
}

/**
 * Le nombre de tokens d'un texte, compté large : trois lettres par token, et un token pour
 * chaque chiffre ou signe. Une écriture non latine ou un emoji compte double.
 */
export function estimerTokens(texte: string): number {
  let tiers = 0;
  for (const signe of texte) {
    if (/[\p{Script=Latin}\s]/u.test(signe)) tiers += 1;
    else tiers += signe.codePointAt(0)! < 0x250 ? 3 : 6;
  }
  return Math.ceil(tiers / 3);
}
