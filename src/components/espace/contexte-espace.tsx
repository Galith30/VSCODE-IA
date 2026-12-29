"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { adresseConnexion } from "@/lib/adresses";
import type { ReponseCode, ReponseEtat } from "@/lib/espace/etat";
import {
  VUE_INITIALE,
  creerSuivi,
  type Message,
  type Vue,
} from "@/lib/espace/suivi";
import { ouvrirPage } from "@/lib/ouvrir-page";

/** Relie les onglets d'un même navigateur, qui partagent la même session. */
const CANAL = "nexamind-espace";
/** Un numéro au hasard, changé à chaque ouverture : il ne contient rien. */
const CLE_OUVERTURE = "nexamind-espace-ouverture";
/** L'ouverture à refermer, tant que la base ne l'a pas confirmé. */
const CLE_DEMANDE = "nexamind-espace-verrouillage";

/** Le canal de cet onglet : un message ne revient pas à celui qui l'envoie. */
let canalOnglet: BroadcastChannel | null = null;

/** Prévient les autres onglets. */
function annoncerAuxOnglets(message: Message) {
  canalOnglet?.postMessage(message);
}

// Sans stockage dans le navigateur, le repère reste en mémoire.
const memoire = new Map<string, string | null>();
function lireRepere(cle: string): string | null {
  try {
    return localStorage.getItem(cle);
  } catch {
    return memoire.get(cle) ?? null;
  }
}
function noterRepere(cle: string, valeur: string | null) {
  memoire.set(cle, valeur);
  try {
    if (valeur === null) localStorage.removeItem(cle);
    else localStorage.setItem(cle, valeur);
  } catch {
    // La copie en mémoire suffit à cet onglet.
  }
}
const ouverture = {
  lire: () => lireRepere(CLE_OUVERTURE) ?? "",
  renouveler: () =>
    noterRepere(CLE_OUVERTURE, `${Date.now()}-${Math.random()}`),
  adopter: (numero: string) => {
    // Un message peut être ancien : il n'écrase jamais le stockage commun.
    memoire.set(CLE_OUVERTURE, numero);
  },
  lireDemande: () => lireRepere(CLE_DEMANDE),
  noterDemande: (numero: string | null) => noterRepere(CLE_DEMANDE, numero),
};

/** Appelle la base par notre serveur. `signal` abandonne la demande. */
async function appeler<Reponse>(
  demande: Record<string, unknown>,
  signal: AbortSignal,
): Promise<Reponse> {
  const reponse = await fetch("/api/espace", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(demande),
    // Une demande partie va au bout, même si la page se ferme.
    keepalive: true,
    signal,
  });
  if (!reponse.ok) throw new Error("Réponse inattendue");
  return reponse.json();
}

let file: Promise<unknown> = Promise.resolve();
/** Une demande à la fois, pour tous les onglets si le navigateur le permet. */
function exclusif<T>(tache: () => Promise<T>): Promise<T> {
  // Absent sur une adresse sans « https », sauf localhost.
  if (navigator.locks) {
    return navigator.locks.request(CANAL, tache) as Promise<T>;
  }
  const suite = file.then(tache, tache);
  file = suite.catch(() => {});
  return suite;
}

function retournerALaConnexion() {
  const { pathname, search } = window.location;
  void ouvrirPage(
    adresseConnexion({ message: "session-expiree", retour: pathname + search }),
  );
}

type Suivi = ReturnType<typeof creerSuivi>;
type Espace = Vue &
  Pick<
    Suivi,
    | "setFenetre"
    | "initialiser"
    | "relire"
    | "creer"
    | "ouvrir"
    | "verrouiller"
    | "prolonger"
    | "masquer"
  >;

const ContexteEspace = createContext<Suivi | null>(null);

function useSuivi(): Suivi {
  const suivi = useContext(ContexteEspace);
  if (!suivi) throw new Error("useEspace s'utilise dans FournisseurEspace.");
  return suivi;
}

export function useEspace(): Espace {
  const suivi = useSuivi();
  const vue = useSyncExternalStore(
    suivi.abonner,
    suivi.lireVue,
    // Celle du serveur : une partie de la page peut démarrer après les autres.
    () => VUE_INITIALE,
  );
  return { ...suivi, ...vue, avertir: vue.avertir && vue.etat === "ouvert" };
}

/** L'état seul : l'écran ne se redessine pas à chaque seconde du compte à rebours. */
export function useEtatEspace(): Vue["etat"] {
  const suivi = useSuivi();
  return useSyncExternalStore(
    suivi.abonner,
    () => suivi.lireVue().etat,
    () => VUE_INITIALE.etat,
  );
}

/** Les actions seules, qui ne changent jamais. */
export const useEspaceStable = (): Pick<
  Suivi,
  "relire" | "setFenetre" | "verrouiller"
> => useSuivi();

/**
 * L'état de l'espace personnel, partagé par le coffre, la page et les fenêtres.
 *
 * Tout se décide dans la base. Le suivi sert à l'affichage : il masque l'espace
 * à temps, même sans réseau, mais ne peut jamais l'ouvrir.
 */
export function FournisseurEspace({ children }: { children: ReactNode }) {
  const [suivi] = useState(() =>
    creerSuivi({
      actions: {
        lire: (signal) => appeler<ReponseEtat>({ action: "lire" }, signal),
        creer: (code, confirmation, signal) =>
          appeler<ReponseCode>(
            { action: "creer", code, confirmation, compris: true },
            signal,
          ),
        ouvrir: (code, signal) =>
          appeler<ReponseCode>({ action: "ouvrir", code }, signal),
        verrouiller: (signal) =>
          appeler<ReponseEtat>({ action: "verrouiller" }, signal),
        signaler: (signal) =>
          appeler<ReponseEtat>({ action: "signaler" }, signal),
      },
      annoncer: annoncerAuxOnglets,
      exclusif,
      ouverture,
      expirer: retournerALaConnexion,
    }),
  );

  // Le compte à rebours, et un verrouillage encore sans réponse.
  useEffect(() => {
    suivi.reprendre();
    const minuterie = setInterval(suivi.surSeconde, 1000);
    // Au réveil de l'ordinateur ou au retour sur l'onglet.
    document.addEventListener("visibilitychange", suivi.surSeconde);
    return () => {
      suivi.arreter();
      clearInterval(minuterie);
      document.removeEventListener("visibilitychange", suivi.surSeconde);
    };
  }, [suivi]);

  useEffect(() => {
    const { surActivite } = suivi;
    const options = { capture: true, passive: true };
    window.addEventListener("click", surActivite);
    window.addEventListener("keydown", surActivite);
    window.addEventListener("scroll", surActivite, options);
    return () => {
      window.removeEventListener("click", surActivite);
      window.removeEventListener("keydown", surActivite);
      window.removeEventListener("scroll", surActivite, options);
    };
  }, [suivi]);

  // Les autres onglets de ce navigateur.
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const canal = new BroadcastChannel(CANAL);
    canalOnglet = canal;
    canal.onmessage = ({ data }) => suivi.surMessage(data as Message);
    return () => {
      canalOnglet = null;
      canal.close();
    };
  }, [suivi]);

  return <ContexteEspace value={suivi}>{children}</ContexteEspace>;
}

/** Reçoit l'état lu par le serveur au chargement de la page. */
export function InitialiserEspace({ reponse }: { reponse: ReponseEtat }) {
  const { initialiser } = useSuivi();
  useEffect(() => initialiser(reponse), [reponse, initialiser]);
  return null;
}
