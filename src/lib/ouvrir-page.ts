let enCours = false;
/** Ce départ est voulu, comme une déconnexion : rien ne doit le retenir. */
export const departEnCours = () => enCours;

/**
 * Ouvre une page en rechargeant toute l'application.
 *
 * Next.js garde les dernières pages cachées dans le navigateur. Quand on change
 * de session, il faut les oublier : elles contiennent un nom ou un mot de passe.
 * La promesse ne finit jamais, pour laisser le bouton bloqué jusqu'à l'arrivée.
 */
export function ouvrirPage(adresse: string): Promise<never> {
  enCours = true;
  window.location.replace(new URL(adresse, window.location.origin));
  return new Promise(() => {});
}
