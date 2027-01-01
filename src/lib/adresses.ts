export const ACCUEIL = "/";
export const CONNEXION = "/connexion";
export const INSCRIPTION = "/inscription";
export const MOT_DE_PASSE_OUBLIE = "/mot-de-passe-oublie";
export const NOUVEAU_MOT_DE_PASSE = "/nouveau-mot-de-passe";
export const BIBLIOTHEQUE = "/bibliotheque";
export const ASSISTANT = "/assistant";
export const ESPACE = "/bibliotheque/personnel";
export const AJOUT = "/documents/nouveau";
/** L'ajout, avec « Partagé » déjà choisi : depuis la bibliothèque. */
export const NOUVEAU_DOCUMENT = `${AJOUT}?visibilite=partage`;
/** L'ajout, avec « Personnel » déjà choisi : depuis l'espace. */
export const NOUVEAU_DOSSIER = `${AJOUT}?visibilite=personnel`;
export const ADMINISTRATION = "/admin";
export const CATEGORIES = "/admin/categories";
export const UTILISATEURS = "/admin/utilisateurs";

export const adresseDocument = (id: string) => `/documents/${id}`;
export const adresseModification = (id: string) => `/documents/${id}/modifier`;

/** En-tête posé par le portier : l'adresse demandée, lue par les pages. */
export const ENTETE_ADRESSE = "x-adresse-demandee";

/**
 * Rend l'adresse de retour si elle est interne, sinon l'accueil.
 * L'adresse vient de l'URL : on ne lui fait jamais confiance.
 */
export function adresseInterne(valeur: unknown): string {
  if (typeof valeur !== "string" || !valeur.startsWith("/")) return ACCUEIL;

  const base = "http://interne.invalid";
  let url: URL;
  try {
    url = new URL(valeur, base);
  } catch {
    return ACCUEIL;
  }

  // « //exemple.com » et « /\exemple.com » mènent à un autre site ;
  // « /.//exemple.com » le devient une fois l'adresse simplifiée.
  if (url.origin !== base || url.pathname.startsWith("//")) return ACCUEIL;

  return url.pathname + url.search + url.hash;
}

/** Les messages que la page de connexion sait afficher. */
export type MessageConnexion =
  | "deconnecte"
  | "session-expiree"
  | "inactivite"
  | "mot-de-passe-modifie"
  | "mot-de-passe-modifie-appareils";

/** L'adresse de la connexion, avec le message à afficher et la page de retour. */
export function adresseConnexion(options: {
  message?: MessageConnexion;
  retour?: string | null;
}): string {
  const parametres = new URLSearchParams();
  if (options.message) parametres.set("message", options.message);

  const retour = adresseInterne(options.retour);
  if (retour !== ACCUEIL) parametres.set("retour", retour);

  const suite = parametres.toString();
  return suite ? `${CONNEXION}?${suite}` : CONNEXION;
}
