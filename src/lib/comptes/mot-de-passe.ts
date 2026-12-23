// Les règles du mot de passe, affichées en direct à l'inscription et vérifiées
// par le serveur.

const LONGUEUR_MIN = 8;
/** Supabase s'arrête à 72 octets ; sans accent, 64 caractères font 64 octets. */
const LONGUEUR_MAX = 64;

/** Lettres sans accent, chiffres, espace et signes du clavier, sauf le trait d'union. */
const CARACTERES_ACCEPTES = /^[ -,.-~]+$/;

type Regle = { libelle: string; respectee: (motDePasse: string) => boolean };

/** Un signe est tout caractère accepté qui n'est ni une lettre, ni un chiffre, ni un espace. */
const COMPOSITION: (Regle & { manque: string })[] = [
  {
    libelle: "Une majuscule",
    manque: "une majuscule",
    respectee: (valeur) => /[A-Z]/.test(valeur),
  },
  {
    libelle: "Une minuscule",
    manque: "une minuscule",
    respectee: (valeur) => /[a-z]/.test(valeur),
  },
  {
    libelle: "Un chiffre",
    manque: "un chiffre",
    respectee: (valeur) => /[0-9]/.test(valeur),
  },
  {
    libelle: "Un signe, par exemple ! ? @ #",
    manque: "un signe comme ! ? @ #",
    respectee: (valeur) => /[!-,./:-@[-`{-~]/.test(valeur),
  },
];

export const REGLES_MOT_DE_PASSE: Regle[] = [
  {
    libelle: `De ${LONGUEUR_MIN} à ${LONGUEUR_MAX} caractères`,
    respectee: (valeur) =>
      valeur.length >= LONGUEUR_MIN && valeur.length <= LONGUEUR_MAX,
  },
  ...COMPOSITION,
  {
    libelle: "Sans accent ni trait d'union",
    respectee: (valeur) => CARACTERES_ACCEPTES.test(valeur),
  },
];

/** Rend le premier problème à corriger, ou `null` si le mot de passe convient. */
export function erreurMotDePasse(motDePasse: string): string | null {
  if (motDePasse && !CARACTERES_ACCEPTES.test(motDePasse)) {
    return "Le mot de passe contient un caractère refusé : accent, trait d'union ou symbole comme €.";
  }
  if (motDePasse.length < LONGUEUR_MIN) {
    return `Le mot de passe doit contenir au moins ${LONGUEUR_MIN} caractères.`;
  }
  if (motDePasse.length > LONGUEUR_MAX) {
    return `Le mot de passe doit contenir ${LONGUEUR_MAX} caractères au maximum.`;
  }
  const manques = COMPOSITION.filter(
    ({ respectee }) => !respectee(motDePasse),
  ).map(({ manque }) => manque);
  return manques.length > 0
    ? `Il manque au mot de passe : ${manques.join(", ")}.`
    : null;
}
