export type Role = "collaborateur" | "administrateur";

/** `nom` est le nom affiché, « Prénom Nom ». */
export type Profil = { id: string; nom: string; prenom: string; role: Role };

const LIBELLES: Record<Role, string> = {
  collaborateur: "Collaborateur",
  administrateur: "Administrateur",
};

export function libelleRole(role: Role): string {
  return LIBELLES[role];
}

/**
 * Le prénom saisi à l'inscription. À défaut (premiers comptes d'essai), c'est
 * le premier mot du nom affiché.
 */
export function choisirPrenom(saisi: unknown, nom: string): string {
  if (typeof saisi === "string" && saisi.trim()) return saisi.trim();
  return nom.trim().split(/\s+/)[0];
}

/** Première lettre du premier et du dernier mot : « Karim Benali » donne « KB ». */
export function initiales(nom: string): string {
  const mots = nom.trim().split(/\s+/);
  const retenus = mots.length > 1 ? [mots[0], mots[mots.length - 1]] : mots;
  return retenus
    .map((mot) => [...mot][0] ?? "")
    .join("")
    .toLocaleUpperCase("fr");
}
