export const LONGUEUR_CODE = 6;

/** Une chaîne d'un chiffre par case, vide si la case n'est pas remplie. */
export type Cases = string[];

export const CASES_VIDES: Cases = Array<string>(LONGUEUR_CODE).fill("");

export function estUnCode(valeur: unknown): valeur is string {
  return typeof valeur === "string" && /^[0-9]{6}$/.test(valeur);
}

/** Le code complet, ou `null` s'il manque un chiffre. */
export function codeComplet(cases: Cases): string | null {
  const code = cases.join("");
  return estUnCode(code) ? code : null;
}

/**
 * Le code, seulement quand son dernier chiffre manquant vient d'arriver.
 * Corriger un code déjà complet ne le « termine » pas une seconde fois.
 */
export function codeTermine(avant: Cases, apres: Cases): string | null {
  return codeComplet(avant) ? null : codeComplet(apres);
}

/**
 * Range dans les cases ce qui vient d'être tapé, collé ou rempli par un
 * gestionnaire de mots de passe, et dit quelle case reçoit ensuite le curseur.
 */
export function saisirChiffres(
  cases: Cases,
  index: number,
  texte: string,
): { cases: Cases; focus: number } {
  let chiffres = texte.replace(/\D/g, "");
  const suivantes = [...cases];

  if (chiffres === "") {
    // La case a été vidée. Une lettre tapée ne change rien.
    if (texte === "") suivantes[index] = "";
    return { cases: suivantes, focus: index };
  }

  // Un chiffre tapé dans une case déjà remplie remplace l'ancien.
  if (chiffres.length === 2 && cases[index] !== "") {
    chiffres = chiffres.replace(cases[index], "");
  }

  // Un code entier remplit tout, quelle que soit la case choisie.
  const debut = chiffres.length >= LONGUEUR_CODE ? 0 : index;
  const places = [...chiffres].slice(0, LONGUEUR_CODE - debut);
  places.forEach((chiffre, rang) => (suivantes[debut + rang] = chiffre));

  return {
    cases: suivantes,
    focus: Math.min(debut + places.length, LONGUEUR_CODE - 1),
  };
}
