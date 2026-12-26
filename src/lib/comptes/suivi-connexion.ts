import {
  DELAI_AVERTISSEMENT,
  DUREE_CONNEXION,
  type ReponseConnexion,
} from "./duree-connexion";

// Le compte à rebours de la connexion dans un onglet. C'est le serveur qui
// décide : l'écran prévient, demande, puis quitte la page.

/** Entre deux signaux d'activité envoyés au serveur. */
const DELAI_SIGNAL = 60_000;
const DELAI_ABANDON = 10_000;

export type VueConnexion = { avertir: boolean; restant: number };
export const VUE_CONNEXION: VueConnexion = {
  avertir: false,
  restant: DUREE_CONNEXION,
};

type Outils = {
  actions: {
    lire: () => Promise<ReponseConnexion>;
    signaler: () => Promise<ReponseConnexion>;
  };
  /** Donne le temps restant aux autres onglets. */
  annoncer: (secondes: number) => void;
  /** Quitte la page pour la connexion. */
  expirer: () => void;
};

export function creerSuiviConnexion({ actions, annoncer, expirer }: Outils) {
  let vue = VUE_CONNEXION;
  const abonnes = new Set<() => void>();
  const changer = (suivante: VueConnexion) => {
    if (suivante.avertir === vue.avertir && suivante.restant === vue.restant) {
      return;
    }
    vue = suivante;
    abonnes.forEach((prevenir) => prevenir());
  };

  let echeance = 0;
  let dernierSignal = 0;
  let verifie = false;
  let occupe = false;
  let fini = false;

  const finir = () => {
    if (fini) return;
    fini = true;
    expirer();
  };

  const recevoir = (secondes: number) => {
    echeance = Date.now() + secondes * 1000;
    const avertir = secondes <= DELAI_AVERTISSEMENT;
    verifie = avertir;
    changer({ avertir, restant: secondes });
  };

  const demander = async (
    action: () => Promise<ReponseConnexion>,
  ): Promise<ReponseConnexion | null> => {
    let delai: ReturnType<typeof setTimeout> | undefined;
    const tropTard = new Promise<null>((rendre) => {
      delai = setTimeout(() => rendre(null), DELAI_ABANDON);
    });
    try {
      return await Promise.race([action(), tropTard]);
    } catch {
      return null;
    } finally {
      clearTimeout(delai);
    }
  };

  /** Un autre onglet a pu prolonger : on demande avant d'avertir ou de quitter. */
  const verifier = async (derniere: boolean) => {
    if (occupe) return;
    occupe = true;
    const reponse = await demander(actions.lire);
    occupe = false;
    if (reponse?.etat === "active") recevoir(reponse.secondes);
    else if (reponse || derniere) finir();
    else changer({ ...vue, avertir: true });
  };

  const surSeconde = () => {
    if (fini) return;
    const restant = Math.max(0, Math.ceil((echeance - Date.now()) / 1000));
    changer({ ...vue, restant });
    if (restant === 0) {
      void verifier(true);
    } else if (restant <= DELAI_AVERTISSEMENT && !verifie) {
      verifie = true;
      void verifier(false);
    }
  };

  const signaler = async () => {
    dernierSignal = Date.now();
    const reponse = await demander(actions.signaler);
    if (!reponse) return false;
    if (reponse.etat === "expiree") {
      finir();
    } else {
      recevoir(reponse.secondes);
      annoncer(reponse.secondes);
    }
    return true;
  };

  return {
    lireVue: () => vue,
    abonner: (prevenir: () => void) => {
      abonnes.add(prevenir);
      return () => void abonnes.delete(prevenir);
    },
    /** Dans le navigateur : ouvrir la page vient de compter comme une activité. */
    demarrer: () => {
      dernierSignal = Date.now();
      echeance = dernierSignal + DUREE_CONNEXION * 1000;
    },
    surSeconde,
    /** Clic, frappe ou défilement. */
    surActivite: () => {
      if (fini || vue.avertir) return;
      const maintenant = Date.now();
      if (maintenant >= echeance) surSeconde();
      else if (maintenant - dernierSignal >= DELAI_SIGNAL) void signaler();
    },
    /** « Rester connecté ». Rend `false` si le serveur ne répond pas. */
    rester: signaler,
    /** Le temps restant, donné par un autre onglet. */
    surMessage: (secondes: number) => {
      if (!fini) recevoir(secondes);
    },
  };
}
