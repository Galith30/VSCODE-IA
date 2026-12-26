import {
  doitSignaler,
  lireAffichage,
  secondesRestantes,
  suiteDuMinuteur,
  type ReponseCode,
  type ReponseEtat,
} from "./etat";

// Le suivi de l'espace dans un onglet, sans rien d'affiché : il se teste seul.
// La base décide de tout. En cas de doute, l'espace reste masqué : après un
// « Verrouiller » sans réponse, seul un code juste, confirmé par le serveur,
// peut le réafficher.

/** Entre deux essais de verrouillage, quand le serveur ne répond pas. */
const DELAI_NOUVEL_ESSAI = 3000;
/** Sans réponse après ce délai, on prévient la personne. */
const DELAI_SANS_REPONSE = 8000;
/** Après ce délai, la demande est abandonnée : elle bloquerait les suivantes. */
const DELAI_ABANDON = 10_000;

export type Etat =
  | "chargement"
  | "panne"
  | "a_creer"
  | "verrouille"
  | "bloque"
  | "ouvert";

export type Vue = {
  etat: Etat;
  /** Secondes avant le verrouillage (ouvert) ou le déblocage (bloqué). */
  restant: number;
  /** Il reste moins d'une minute avant le verrouillage. */
  avertir: boolean;
  /** L'espace est masqué ici, mais le serveur n'a pas confirmé. */
  echecVerrouillage: boolean;
  /** Une création a été refusée : l'espace existait déjà, avec son premier code. */
  dejaCree: boolean;
  fenetre: "code" | "oublie" | null;
};

export const VUE_INITIALE: Vue = {
  etat: "chargement",
  restant: 0,
  avertir: false,
  echecVerrouillage: false,
  dejaCree: false,
  fenetre: null,
};

export type Message =
  /** Verrouillage demandé. `ouverture` : celle que l'on ferme. */
  | { type: "verrouiller"; ouverture: string }
  /** L'espace vient sans doute de se fermer : masquer, puis relire. */
  | { type: "masquer" }
  /** L'état a changé : relire. `ouverture` : la dernière connue. */
  | { type: "change"; ouverture: string };

type Action<Reponse> = (signal: AbortSignal) => Promise<Reponse>;

type Outils = {
  actions: {
    lire: Action<ReponseEtat>;
    creer: (
      code: string,
      confirmation: string,
      signal: AbortSignal,
    ) => Promise<ReponseCode>;
    ouvrir: (code: string, signal: AbortSignal) => Promise<ReponseCode>;
    verrouiller: Action<ReponseEtat>;
    signaler: Action<ReponseEtat>;
  };
  /** Prévient les autres onglets du navigateur. */
  annoncer: (message: Message) => void;
  /**
   * Fait passer verrouillages et codes un par un, tous onglets confondus. Une
   * ancienne demande de verrouillage est ainsi finie avant l'envoi d'un code.
   */
  exclusif: <T>(tache: () => Promise<T>) => Promise<T>;
  /**
   * Le repère de la dernière ouverture, commun aux onglets. Rien de secret.
   * « Demande » : l'ouverture que l'on veut fermer, tant que la base ne l'a pas
   * confirmé. Une page rechargée ou un onglet neuf la retrouve.
   */
  ouverture: {
    lire: () => string;
    renouveler: () => void;
    /** Reçoit le repère d'un autre onglet, si le navigateur n'a pas de stockage. */
    adopter: (numero: string) => void;
    lireDemande: () => string | null;
    noterDemande: (numero: string | null) => void;
  };
  /** La session est fermée : retour à la connexion. */
  expirer: () => void;
};

/** Rend « panne » en cas d'erreur, ou si la réponse n'arrive pas à temps. */
async function demander<Reponse extends { etat: string }>(
  action: Action<Reponse>,
): Promise<Reponse | { etat: "panne" }> {
  const abandon = new AbortController();
  let delai: ReturnType<typeof setTimeout> | undefined;
  const tropTard = new Promise<{ etat: "panne" }>((rendre) => {
    delai = setTimeout(() => {
      abandon.abort();
      rendre({ etat: "panne" });
    }, DELAI_ABANDON);
  });
  try {
    return await Promise.race([action(abandon.signal), tropTard]);
  } catch {
    return { etat: "panne" };
  } finally {
    clearTimeout(delai);
  }
}

export function creerSuivi(outils: Outils) {
  const { actions, annoncer, ouverture, expirer } = outils;

  /** Si le navigateur refuse son verrou, c'est une panne comme une autre. */
  const exclusif = <Reponse>(tache: () => Promise<Reponse>) =>
    outils.exclusif(tache).catch(() => ({ etat: "panne" as const }));

  let vue = VUE_INITIALE;
  const abonnes = new Set<() => void>();
  const changer = (partie: Partial<Vue>) => {
    vue = { ...vue, ...partie };
    abonnes.forEach((prevenir) => prevenir());
  };

  /** L'heure de fin, selon l'horloge de cet appareil. */
  let echeance = 0;
  let dernierSignal = 0;
  let finVerifiee = false;
  /** Change à chaque décision : une réponse plus ancienne est alors ignorée. */
  let generation = 0;

  /** Le verrouillage demandé, tant que le serveur ne l'a pas confirmé. */
  let attente: { ouverture: string } | null = null;
  /** Une demande de cet onglet est partie, et n'a pas encore fini. */
  let occupe = false;
  let nouvelEssai: ReturnType<typeof setTimeout> | undefined;

  const finirAttente = () => {
    if (attente && ouverture.lireDemande() === attente.ouverture) {
      ouverture.noterDemande(null);
    }
    attente = null;
    clearTimeout(nouvelEssai);
    if (vue.echecVerrouillage) changer({ echecVerrouillage: false });
  };

  const annoncerChangement = () =>
    annoncer({ type: "change", ouverture: ouverture.lire() });

  /** `depuis` : l'envoi de la demande, pour qu'une réponse lente n'ajoute rien. */
  const appliquer = (reponse: ReponseEtat, depuis = Date.now()) => {
    if (reponse.etat === "session_expiree") {
      generation += 1;
      finirAttente();
      changer({ etat: "verrouille", avertir: false });
      return expirer();
    }
    if (reponse.etat === "panne") {
      // On garde ce qu'on savait déjà ; le minuteur continue.
      if (vue.etat === "chargement") changer({ etat: "panne" });
      return;
    }

    const { etat, secondes, avertir } = lireAffichage(reponse);
    if (attente) {
      if (etat === "ouvert") {
        changer({ etat: "verrouille", avertir: false });
        return;
      }
      finirAttente();
    }
    echeance = depuis + secondes * 1000;
    finVerifiee = avertir;
    changer({
      etat,
      restant: secondesRestantes(echeance, Date.now()),
      avertir,
    });
    if (etat === "ouvert") changer({ fenetre: null, dejaCree: false });
  };

  let derniereEnvoyee = 0;
  let derniereRecue = 0;
  /**
   * À appeler à l'envoi. La fonction rendue dit, à l'arrivée, si la réponse
   * compte encore : aucune décision ni réponse plus récente depuis.
   */
  const suivreReponse = () => {
    const depart = generation;
    const numero = ++derniereEnvoyee;
    return () => {
      if (depart !== generation || numero < derniereRecue) return false;
      derniereRecue = numero;
      return true;
    };
  };

  const relire = async () => {
    const compte = suivreReponse();
    const envoi = Date.now();
    const reponse = await demander(actions.lire);
    if (compte()) appliquer(reponse, envoi);
  };

  const planifier = () => {
    clearTimeout(nouvelEssai);
    nouvelEssai = setTimeout(() => void tenter(false), DELAI_NOUVEL_ESSAI);
  };

  /** Demande le verrouillage, puis recommence jusqu'à la confirmation. */
  const tenter = async (premier: boolean) => {
    if (!attente || occupe) return;
    occupe = true;
    const sansReponse = setTimeout(() => {
      if (attente) changer({ echecVerrouillage: true });
    }, DELAI_SANS_REPONSE);

    const reponse = await exclusif(async () => {
      if (!attente) return { etat: "inutile" as const };
      const actuelle = ouverture.lire();
      if (attente.ouverture !== actuelle) {
        // Rouvert depuis avec le bon code : un nouvel essai ne le referme pas.
        if (!premier) return { etat: "depasse" as const };
        // Un clic, lui, vaut pour l'ouverture qui vient d'arriver.
        attente.ouverture = actuelle;
        ouverture.noterDemande(actuelle);
        annoncer({ type: "verrouiller", ouverture: actuelle });
      }
      return demander(actions.verrouiller);
    });
    clearTimeout(sansReponse);
    occupe = false;

    if (!attente || reponse.etat === "inutile") return;
    if (reponse.etat === "depasse") {
      finirAttente();
      void relire();
    } else if (reponse.etat === "panne") {
      changer({ echecVerrouillage: true });
      planifier();
    } else {
      generation += 1;
      appliquer(reponse);
      annoncerChangement();
    }
  };

  /** Page rechargée ou onglet neuf : un verrouillage attend peut-être encore. */
  const reprendreDemande = () => {
    const demandee = ouverture.lireDemande();
    if (attente || demandee === null) return;
    if (demandee !== ouverture.lire()) {
      // L'espace a été rouvert depuis.
      ouverture.noterDemande(null);
      return;
    }
    attente = { ouverture: demandee };
    changer({ etat: "verrouille", avertir: false });
    void tenter(false);
  };

  const verrouiller = async () => {
    generation += 1;
    // Masqué tout de suite, dans tous les onglets, sans attendre le serveur.
    attente = { ouverture: ouverture.lire() };
    ouverture.noterDemande(attente.ouverture);
    changer({ etat: "verrouille", avertir: false });
    annoncer({ type: "verrouiller", ouverture: attente.ouverture });
    await tenter(true);
  };

  const envoyerCode = async (action: Action<ReponseCode>) => {
    generation += 1;
    const enAttente = attente;
    let envoi = 0;
    const reponse = await exclusif(async () => {
      envoi = Date.now();
      const recue = await demander(action);
      if (recue.etat === "ouvert") ouverture.renouveler();
      return recue;
    });
    if (reponse.etat === "existe_deja") {
      // La première création a pu ouvrir l'espace sans que l'écran le sache. On
      // le referme : le premier code est demandé pendant qu'on s'en souvient.
      changer({ dejaCree: true });
      await verrouiller();
      return reponse;
    }
    // Un verrouillage demandé pendant l'envoi l'emporte : il va suivre.
    if (attente && attente !== enAttente) return reponse;

    // Verrouillages et codes passent un par un : cette réponse est la dernière,
    // et une lecture plus ancienne ne compte plus.
    generation += 1;
    if (reponse.etat === "panne") {
      // Le serveur a peut-être déjà fermé l'espace, avant d'essayer le code.
      annoncer({ type: "masquer" });
      return reponse;
    }
    if (reponse.etat === "code_faux") {
      // Le serveur ferme toujours avant d'essayer un code.
      finirAttente();
      annoncer({ type: "masquer" });
      return reponse;
    }
    if (reponse.etat === "ouvert") {
      // Fermé juste avant : « ouvert » prouve donc que le code est juste.
      dernierSignal = Date.now();
      finirAttente();
    }
    appliquer(reponse, envoi);
    annoncerChangement();
    return reponse;
  };

  /** Rend `false` si le serveur ne répond pas. */
  const prolonger = async () => {
    generation += 1;
    const compte = suivreReponse();
    const envoi = Date.now();
    const reponse = await demander(actions.signaler);
    if (!compte()) return true;
    if (reponse.etat === "panne") return false;
    dernierSignal = Date.now();
    appliquer(reponse, envoi);
    annoncerChangement();
    return true;
  };

  /** Masqué dans cet onglet, sans rien demander au serveur. */
  const masquerIci = () => {
    generation += 1;
    const visible = vue.etat === "ouvert" || vue.etat === "chargement";
    changer({ avertir: false, etat: visible ? "verrouille" : vue.etat });
  };

  return {
    lireVue: () => vue,
    abonner: (prevenir: () => void) => {
      abonnes.add(prevenir);
      return () => void abonnes.delete(prevenir);
    },
    arreter: () => clearTimeout(nouvelEssai),
    reprendre: () => {
      if (attente) planifier();
      else reprendreDemande();
    },
    setFenetre: (fenetre: Vue["fenetre"]) => changer({ fenetre }),

    /**
     * L'état lu par le serveur en préparant la page. Elle peut avoir été
     * préparée avant un verrouillage : « ouvert » est toujours redemandé.
     */
    initialiser: (reponse: ReponseEtat) => {
      if (reponse.etat !== "session_expiree") reprendreDemande();
      if (vue.etat === "chargement" && reponse.etat !== "ouvert") {
        appliquer(reponse);
      } else {
        void relire();
      }
    },
    appliquer,
    relire,
    verrouiller,
    creer: (code: string, confirmation: string) =>
      envoyerCode((signal) => actions.creer(code, confirmation, signal)),
    ouvrir: (code: string) =>
      envoyerCode((signal) => actions.ouvrir(code, signal)),
    prolonger,
    /** À la déconnexion : la session fermée, l'espace l'est aussi. */
    masquer: () => {
      finirAttente();
      masquerIci();
      annoncer({ type: "masquer" });
    },

    /** Le compte à rebours, tant que l'espace est ouvert ou bloqué. */
    surSeconde: () => {
      if (vue.etat !== "ouvert" && vue.etat !== "bloque") return;
      const reste = secondesRestantes(echeance, Date.now());
      const suite = suiteDuMinuteur(vue.etat, reste);
      if (reste !== vue.restant) changer({ restant: reste });
      if (suite === "fin") {
        generation += 1;
        changer({ etat: "verrouille", avertir: false });
        // Une prolongation a pu arriver à temps dans la base, d'ici ou d'un
        // autre onglet : l'écran masque d'abord, puis suit sa réponse.
        void relire();
      } else if (suite === "avertir" && !finVerifiee) {
        // Un autre onglet a pu prolonger : on demande avant d'avertir.
        finVerifiee = true;
        void relire().then(() => {
          if (finVerifiee) changer({ avertir: true });
        });
      }
    },

    /**
     * Clic, frappe ou défilement. Pendant l'avertissement, seul le bouton
     * « Rester ouvert » compte.
     */
    surActivite: () => {
      const maintenant = Date.now();
      if (
        vue.etat !== "ouvert" ||
        vue.avertir ||
        !doitSignaler(maintenant, dernierSignal, echeance)
      ) {
        return;
      }
      dernierSignal = maintenant;
      const compte = suivreReponse();
      void demander(actions.signaler).then((reponse) => {
        if (compte()) appliquer(reponse, maintenant);
      });
    },

    /** Un message d'un autre onglet de ce navigateur. */
    surMessage: (message: Message) => {
      if (message.type === "change") ouverture.adopter(message.ouverture);
      const actuelle = ouverture.lire();
      if (message.type === "verrouiller" && message.ouverture === actuelle) {
        attente = { ouverture: actuelle };
        masquerIci();
        // L'autre onglet s'en charge ; celui-ci prend le relais s'il est fermé.
        planifier();
        return;
      }
      if (message.type === "masquer") {
        masquerIci();
      } else if (attente && attente.ouverture !== actuelle) {
        finirAttente();
      }
      void relire();
    },
  };
}
