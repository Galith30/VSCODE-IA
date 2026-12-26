import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ReponseCode, ReponseEtat } from "@/lib/espace/etat";
import { creerSuivi } from "@/lib/espace/suivi";

// Une base imitée, partagée par les onglets d'un navigateur. « connexion »
// décide de ce que devient chaque demande de verrouillage :
//   normale : la base répond ; coupee : la demande échoue ;
//   muette : aucune réponse, jusqu'à « finir ».

const BON = "482913";
const FAUX = "111111";
const OUVERT = { etat: "ouvert", secondes: 900 } as const;
const VERROUILLE = { etat: "verrouille" } as const;
const BLOQUE = { etat: "bloque", secondes: 900 } as const;

function navigateur({ stockage = true } = {}) {
  const base = { ouverte: true, connexion: "normale", coupureLecture: false, verrousRefuses: false };
  const enSuspens: (() => void)[] = [];
  const onglets: ReturnType<typeof creerSuivi>[] = [];
  const commun = { numero: "1", demande: null as string | null };
  let file: Promise<unknown> = Promise.resolve();
  const etat = () => (base.ouverte ? OUVERT : VERROUILLE);

  const actions = {
    lire: vi.fn(async (): Promise<ReponseEtat> => {
      if (base.coupureLecture) throw new Error("réseau");
      return etat();
    }),
    verrouiller: vi.fn(async (): Promise<ReponseEtat> => {
      if (base.connexion === "coupee") throw new Error("réseau");
      if (base.connexion === "muette") {
        await new Promise<void>((finir) => enSuspens.push(finir));
      }
      base.ouverte = false;
      return etat();
    }),
    // Comme le serveur : tout code ferme d'abord, puis ouvre s'il est juste.
    ouvrir: vi.fn(async (code: string): Promise<ReponseCode> => {
      base.ouverte = code === BON;
      return base.ouverte ? OUVERT : { etat: "code_faux" as const, essais_restants: 4 };
    }),
    creer: vi.fn(async () => ({ etat: "existe_deja" as const })),
    signaler: vi.fn(async () => etat()),
  };

  const expirer = vi.fn();
  const ouvrirOnglet = () => {
    // Sans stockage, chaque onglet n'a que sa propre mémoire.
    const memoire = stockage ? commun : { ...commun };
    const suivi = creerSuivi({
      actions,
      annoncer: (message) =>
        onglets.filter((autre) => autre !== suivi).forEach((autre) => autre.surMessage(message)),
      // Une seule demande à la fois, pour tous les onglets.
      exclusif: <T>(tache: () => Promise<T>) => {
        if (base.verrousRefuses) return Promise.reject(new Error("refusé"));
        const suite = file.then(tache, tache);
        file = suite.catch(() => {});
        return suite;
      },
      ouverture: {
        lire: () => memoire.numero,
        renouveler: () => void (memoire.numero += "+"),
        // Avec un stockage commun, un vieux message ne doit pas l'écraser.
        adopter: (numero) => void (stockage || (memoire.numero = numero)),
        lireDemande: () => memoire.demande,
        noterDemande: (numero) => void (memoire.demande = numero),
      },
      expirer,
    });
    onglets.push(suivi);
    return suivi;
  };
  const finir = () => enSuspens.splice(0).forEach((suite) => suite());
  return { base, actions, ouvrirOnglet, finir, onglets, expirer };
}

const attendre = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
let n: ReturnType<typeof navigateur>;
let a: ReturnType<typeof creerSuivi>;

beforeEach(async () => {
  vi.useFakeTimers();
  n = navigateur();
  a = n.ouvrirOnglet();
  a.initialiser(OUVERT);
  await attendre();
});
afterEach(() => {
  n.onglets.forEach((onglet) => onglet.arreter());
  vi.useRealTimers();
});

const etat = (onglet = a) => onglet.lireVue().etat;

describe("un seul onglet", () => {
  it("masque tout de suite, puis suit la base", async () => {
    void a.verrouiller();
    expect(etat()).toBe("verrouille");
    await attendre();
    expect(n.base.ouverte).toBe(false);
    expect(a.lireVue().echecVerrouillage).toBe(false);
  });

  it("sans serveur : reste masqué, le dit, et verrouille à son retour", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(6500);
    expect(a.lireVue()).toMatchObject({ etat: "verrouille", avertir: false, echecVerrouillage: true });
    n.base.connexion = "normale";
    await attendre(3000);
    expect(n.base.ouverte).toBe(false);
    expect(a.lireVue().echecVerrouillage).toBe(false);
  });

  it("ne redemande plus rien une fois verrouillé", async () => {
    await a.verrouiller();
    await attendre(60_000);
    expect(n.actions.verrouiller).toHaveBeenCalledOnce();
  });

  it("[6] serveur muet : le message s'affiche quand même", async () => {
    n.base.connexion = "muette";
    void a.verrouiller();
    await attendre(10_000);
    expect(a.lireVue()).toMatchObject({ etat: "verrouille", echecVerrouillage: true });
    n.finir();
    n.base.connexion = "normale";
    await attendre(4000);
    expect(n.base.ouverte).toBe(false);
    expect(a.lireVue().echecVerrouillage).toBe(false);
  });

  it("[6] espace « déjà créé », sans serveur : le verrouillage est redemandé", async () => {
    const b = n.ouvrirOnglet();
    b.initialiser({ etat: "a_creer" });
    n.base.connexion = "coupee";
    void b.creer(BON, BON);
    await attendre(10);
    expect(b.lireVue().echecVerrouillage).toBe(true);
    n.base.connexion = "normale";
    await attendre(3000);
    expect(n.base.ouverte).toBe(false);
  });

  it("insiste après l'heure prévue, tant que la base n'a pas confirmé", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(901_000);
    a.surSeconde();
    expect(a.lireVue()).toMatchObject({ etat: "verrouille", echecVerrouillage: true });
  });

  it("une réponse « ouvert » en retard ne réaffiche rien", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    await a.relire();
    a.appliquer(OUVERT);
    expect(etat()).toBe("verrouille");
  });

  it("une page préparée avant le verrouillage ne réaffiche rien", async () => {
    await a.verrouiller();
    a.initialiser(OUVERT);
    expect(etat()).toBe("verrouille");
    await attendre();
    expect(etat()).toBe("verrouille");
  });
});

describe("[5] un code tapé pendant l'attente", () => {
  it("faux : l'espace reste masqué, et finit verrouillé", async () => {
    n.base.connexion = "muette";
    void a.verrouiller();
    await attendre(10);
    void a.ouvrir(FAUX);
    n.finir();
    n.base.connexion = "normale";
    await attendre(5000);
    expect(etat()).toBe("verrouille");
    expect(n.base.ouverte).toBe(false);
  });

  it("envoyé puis perdu : le verrouillage est toujours redemandé", async () => {
    let echouer = () => {};
    n.actions.verrouiller.mockImplementationOnce(
      () => new Promise((_ok, refuser) => (echouer = () => refuser(new Error("réseau")))),
    );
    n.actions.ouvrir.mockRejectedValueOnce(new Error("réseau"));
    void a.verrouiller();
    await attendre(10);
    void a.ouvrir(BON);
    echouer();
    await attendre(5000);
    expect(n.base.ouverte).toBe(false);
    expect(etat()).toBe("verrouille");
  });

  it("juste : l'espace se rouvre, et l'ancienne demande ne le referme pas", async () => {
    n.base.connexion = "muette";
    void a.verrouiller();
    await attendre(10);
    void a.ouvrir(BON);
    await attendre(10);
    n.finir();
    n.base.connexion = "normale";
    await attendre(10_000);
    expect(n.base.ouverte).toBe(true);
    expect(etat()).toBe("ouvert");
    expect(a.lireVue().echecVerrouillage).toBe(false);
  });

  it("juste, pendant un nouvel essai : l'espace reste ouvert", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(2990);
    n.base.connexion = "muette";
    await attendre(20);
    void a.ouvrir(BON);
    await attendre(10);
    n.finir();
    n.base.connexion = "normale";
    await attendre(10_000);
    expect(n.base.ouverte).toBe(true);
    expect(etat()).toBe("ouvert");
  });
});

describe("[4] deux onglets", () => {
  let b: ReturnType<typeof creerSuivi>;
  beforeEach(async () => {
    b = n.ouvrirOnglet();
    b.initialiser(OUVERT);
    await attendre();
  });

  it("l'autre onglet est masqué sans attendre le serveur", async () => {
    n.base.connexion = "muette";
    void a.verrouiller();
    await attendre();
    expect(etat(b)).toBe("verrouille");
  });

  it("l'autre onglet ne réaffiche pas l'espace si le verrouillage a échoué", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    await b.relire();
    expect(etat(b)).toBe("verrouille");
    b.surActivite();
    await attendre(100);
    expect(n.actions.signaler).not.toHaveBeenCalled();
  });

  it("deux clics sans serveur : les nouveaux essais continuent", async () => {
    n.base.connexion = "coupee";
    n.base.coupureLecture = true;
    void a.verrouiller();
    void b.verrouiller();
    await attendre(100);
    n.base.connexion = "normale";
    n.base.coupureLecture = false;
    await attendre(7000);
    expect(n.base.ouverte).toBe(false);
    expect(a.lireVue().echecVerrouillage).toBe(false);
    expect(b.lireVue().echecVerrouillage).toBe(false);
  });

  it("si l'onglet du clic est fermé, l'autre termine le verrouillage", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    a.arreter();
    n.base.connexion = "normale";
    await attendre(7000);
    expect(n.base.ouverte).toBe(false);
  });

  it("rouvert avec le bon code dans l'autre onglet, il n'est pas refermé", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    void b.ouvrir(BON);
    n.base.connexion = "normale";
    await attendre(10_000);
    expect(n.base.ouverte).toBe(true);
    expect(etat(a)).toBe("ouvert");
    expect(etat(b)).toBe("ouvert");
  });

  it("un vieux message de verrouillage ne referme pas l'espace rouvert", async () => {
    const recus: Parameters<typeof b.surMessage>[0][] = [];
    const recevoir = b.surMessage;
    b.surMessage = (message) => void recus.push(message);
    await a.verrouiller();
    await a.ouvrir(BON);
    recus.forEach((message) => recevoir(message));
    await attendre(10_000);
    expect(n.base.ouverte).toBe(true);
    expect(etat(b)).toBe("ouvert");
  });
});

describe("les cas trouvés par le relecteur", () => {
  it.each(["onglet neuf", "page rechargée"])("%s pendant l'attente : l'espace reste masqué, et finit verrouillé", async (cas) => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    if (cas === "page rechargée") a.arreter();
    const c = n.ouvrirOnglet();
    c.initialiser(OUVERT);
    await attendre(30_000);
    expect(etat(c)).toBe("verrouille");
    expect(c.lireVue().echecVerrouillage).toBe(true);
    n.base.connexion = "normale";
    await attendre(4000);
    expect(n.base.ouverte).toBe(false);
    expect(c.lireVue().echecVerrouillage).toBe(false);
  });

  it("une page lue avant un verrouillage réussi n'affiche jamais « ouvert »", async () => {
    await a.verrouiller();
    const c = n.ouvrirOnglet();
    c.initialiser(OUVERT);
    expect(etat(c)).toBe("chargement");
    await attendre();
    expect(etat(c)).toBe("verrouille");
  });

  it("une demande sans fin est abandonnée, puis refaite", async () => {
    n.base.connexion = "muette";
    void a.verrouiller();
    await attendre(1000);
    n.base.connexion = "normale";
    await attendre(20_000);
    expect(n.base.ouverte).toBe(false);
    expect(a.lireVue().echecVerrouillage).toBe(false);
  });

  it("une demande sans fin ne bloque pas un code tapé dans un autre onglet", async () => {
    const b = n.ouvrirOnglet();
    b.initialiser(OUVERT);
    n.base.connexion = "muette";
    void a.verrouiller();
    await attendre(1000);
    n.base.connexion = "normale";
    void b.ouvrir(BON);
    await attendre(20_000);
    expect(n.base.ouverte).toBe(true);
    expect([etat(a), etat(b)]).toEqual(["ouvert", "ouvert"]);
  });

  it("un code sans réponse finit par rendre une panne", async () => {
    n.actions.ouvrir.mockImplementationOnce(() => new Promise(() => {}));
    const reponse = a.ouvrir(BON);
    await attendre(20_000);
    expect(await reponse).toEqual({ etat: "panne" });
  });

  it("un blocage appris pendant l'attente s'affiche", async () => {
    n.base.connexion = "muette";
    void a.verrouiller();
    await attendre(1000);
    n.actions.ouvrir.mockResolvedValueOnce(BLOQUE);
    void a.ouvrir(FAUX);
    n.finir();
    await attendre(10);
    expect(etat()).toBe("bloque");
  });

  it("une session expirée apprise pendant l'attente ramène à la connexion", async () => {
    n.base.connexion = "muette";
    void a.verrouiller();
    await attendre(1000);
    n.actions.ouvrir.mockResolvedValueOnce({ etat: "session_expiree" });
    void a.ouvrir(BON);
    n.finir();
    await attendre(10);
    expect(n.expirer).toHaveBeenCalled();
  });

  it("un code faux masque aussi les autres onglets", async () => {
    const b = n.ouvrirOnglet();
    b.initialiser(OUVERT);
    await attendre();
    expect(etat(b)).toBe("ouvert");
    await a.ouvrir(FAUX);
    await attendre();
    expect(etat(b)).toBe("verrouille");
  });

  it("une vieille lecture « ouvert » ne réaffiche rien après un code faux", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    let lire: (reponse: ReponseEtat) => void = () => {};
    let repondre: (reponse: ReponseCode) => void = () => {};
    n.actions.ouvrir.mockImplementationOnce(() => new Promise((fin) => (repondre = fin)));
    void a.ouvrir(FAUX);
    await attendre(10);
    n.actions.lire.mockImplementationOnce(() => new Promise((fin) => (lire = fin)));
    void a.relire();
    repondre({ etat: "code_faux", essais_restants: 4 });
    await attendre(10);
    lire(OUVERT);
    await attendre(10);
    expect(etat()).toBe("verrouille");
  });

  it("session expirée ou déconnexion : masqué sans attendre la page suivante", async () => {
    n.actions.lire.mockResolvedValueOnce({ etat: "session_expiree" });
    await a.relire();
    expect(n.expirer).toHaveBeenCalled();
    expect(etat()).toBe("verrouille");
    const b = n.ouvrirOnglet();
    b.initialiser(OUVERT);
    await attendre();
    b.masquer();
    expect(etat(b)).toBe("verrouille");
  });

  it("sans stockage dans le navigateur, l'autre onglet est masqué aussi", async () => {
    const m = navigateur({ stockage: false });
    const x = m.ouvrirOnglet();
    const y = m.ouvrirOnglet();
    x.initialiser(VERROUILLE);
    y.initialiser(VERROUILLE);
    await x.ouvrir(BON);
    await attendre();
    expect(etat(y)).toBe("ouvert");
    m.base.connexion = "coupee";
    void x.verrouiller();
    await attendre(1000);
    expect(etat(y)).toBe("verrouille");
    m.onglets.forEach((onglet) => onglet.arreter());
  });

  it("une réponse lente n'allonge pas les 15 minutes", async () => {
    n.actions.lire.mockImplementationOnce(async () => {
      await new Promise((fin) => setTimeout(fin, 9000));
      return OUVERT;
    });
    void a.relire();
    await attendre(9010);
    expect(a.lireVue().restant).toBeLessThanOrEqual(891);
  });

  it("trois onglets : rouverts ensemble, et plus rien ne les referme", async () => {
    const [b, c] = [n.ouvrirOnglet(), n.ouvrirOnglet()];
    b.initialiser(OUVERT);
    c.initialiser(OUVERT);
    await attendre();
    n.base.connexion = "coupee";
    void a.verrouiller();
    void b.verrouiller();
    await attendre(4000);
    expect([a, b, c].map((onglet) => etat(onglet))).toEqual(Array(3).fill("verrouille"));
    n.base.connexion = "normale";
    void c.ouvrir(BON);
    await attendre(30_000);
    expect(n.base.ouverte).toBe(true);
    expect([a, b, c].map((onglet) => etat(onglet))).toEqual(Array(3).fill("ouvert"));
  });
});

describe("les cas de la seconde relecture", () => {
  it("deux lectures croisées : la plus ancienne ne réaffiche rien", async () => {
    const b = n.ouvrirOnglet();
    b.initialiser(OUVERT);
    await attendre();
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    n.actions.ouvrir.mockRejectedValueOnce(new Error("réseau"));
    let lente: (reponse: ReponseEtat) => void = () => {};
    n.actions.lire.mockImplementationOnce(() => new Promise((fin) => (lente = fin)));
    await a.ouvrir(BON);
    // L'essai de A échoue encore ; c'est un autre onglet qui verrouille.
    n.actions.verrouiller.mockRejectedValueOnce(new Error("réseau"));
    n.base.connexion = "normale";
    await attendre(4000);
    expect(n.base.ouverte).toBe(false);
    lente(OUVERT);
    await attendre(10);
    expect(etat(b)).toBe("verrouille");
  });

  it("les verrous du navigateur sont refusés : le verrouillage finit quand même", async () => {
    n.base.verrousRefuses = true;
    void a.verrouiller();
    await attendre(9000);
    expect(a.lireVue().echecVerrouillage).toBe(true);
    expect(await a.ouvrir(BON)).toEqual({ etat: "panne" });
    n.base.verrousRefuses = false;
    await attendre(5000);
    expect(n.base.ouverte).toBe(false);
  });

  it("une page périmée n'efface pas la demande en cours", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    const c = n.ouvrirOnglet();
    c.initialiser(VERROUILLE);
    await attendre(100);
    a.arreter();
    const d = n.ouvrirOnglet();
    d.initialiser(OUVERT);
    await attendre(1000);
    expect(etat(d)).toBe("verrouille");
  });

  it("page rechargée, sans état reçu du serveur : les essais reprennent", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    a.arreter();
    const d = n.ouvrirOnglet();
    d.reprendre();
    n.base.connexion = "normale";
    await attendre(4000);
    expect(etat(d)).toBe("verrouille");
    expect(n.base.ouverte).toBe(false);
  });

  it("une demande d'hier ne referme pas l'espace rouvert depuis", async () => {
    n.base.connexion = "coupee";
    void a.verrouiller();
    await attendre(100);
    a.arreter();
    n.base.connexion = "normale";
    const d = n.ouvrirOnglet();
    d.initialiser(VERROUILLE);
    await d.ouvrir(BON);
    await attendre(30_000);
    expect(etat(d)).toBe("ouvert");
    expect(n.base.ouverte).toBe(true);
  });

  it("aucune boucle de messages entre trois onglets", async () => {
    const [b, c] = [n.ouvrirOnglet(), n.ouvrirOnglet()];
    b.initialiser(OUVERT);
    c.initialiser(OUVERT);
    await b.ouvrir(FAUX);
    await b.ouvrir(BON);
    await b.prolonger();
    await attendre(20_000);
    const lectures = n.actions.lire.mock.calls.length;
    await attendre(120_000);
    expect(n.actions.lire).toHaveBeenCalledTimes(lectures);
  });
});
