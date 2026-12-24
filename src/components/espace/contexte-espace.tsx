"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  creerMonEspace,
  lireMonEspace,
  ouvrirMonEspace,
  signalerMonActivite,
  verrouillerMonEspace,
} from "@/app/(application)/actions";
import { adresseConnexion } from "@/lib/adresses";
import {
  DELAI_AVERTISSEMENT,
  type ReponseCode,
  type ReponseEtat,
} from "@/lib/espace/etat";
import { ouvrirPage } from "@/lib/ouvrir-page";

/** Un signal d'activité au plus par minute. */
const INTERVALLE_SIGNAL = 60_000;
/** Relie les onglets d'un même navigateur, qui partagent la même session. */
const CANAL = "nexamind-espace";

type Etat =
  | "chargement"
  | "panne"
  | "a_creer"
  | "verrouille"
  | "bloque"
  | "ouvert";

type Espace = {
  etat: Etat;
  /** Secondes avant le verrouillage (ouvert) ou le déblocage (bloqué). */
  restant: number;
  /** Il reste moins d'une minute avant le verrouillage. */
  avertir: boolean;
  /** Le dernier « Verrouiller » n'a pas atteint le serveur. */
  echecVerrouillage: boolean;
  fenetre: "code" | "oublie" | null;
  setFenetre: (fenetre: "code" | "oublie" | null) => void;
  appliquer: (reponse: ReponseEtat) => void;
  relire: () => Promise<void>;
  creer: (code: string, confirmation: string) => Promise<ReponseCode>;
  ouvrir: (code: string) => Promise<ReponseCode>;
  verrouiller: () => Promise<void>;
  /** Rend `false` si le serveur ne répond pas. */
  prolonger: () => Promise<boolean>;
};

const ContexteEspace = createContext<Espace | null>(null);

export function useEspace(): Espace {
  const espace = useContext(ContexteEspace);
  if (!espace) throw new Error("useEspace s'utilise dans FournisseurEspace.");
  return espace;
}

async function demander<Reponse extends { etat: string }>(
  action: () => Promise<Reponse>,
): Promise<Reponse | { etat: "panne" }> {
  try {
    return await action();
  } catch {
    return { etat: "panne" };
  }
}

/** Prévient les autres onglets, par exemple avant de quitter l'application. */
export function annoncerAuxOnglets(message: "verrouille" | "change") {
  if (typeof BroadcastChannel === "undefined") return;
  const canal = new BroadcastChannel(CANAL);
  canal.postMessage(message);
  canal.close();
}

/**
 * L'état de l'espace personnel, partagé par le coffre, la page et les fenêtres.
 *
 * Tout se décide dans la base. Ce minuteur sert à l'affichage : il masque
 * l'espace à temps, même sans réseau, mais ne peut jamais l'ouvrir.
 */
export function FournisseurEspace({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<Etat>("chargement");
  const [restant, setRestant] = useState(0);
  const [avertir, setAvertir] = useState(false);
  const [echecVerrouillage, setEchecVerrouillage] = useState(false);
  const [fenetre, setFenetre] = useState<Espace["fenetre"]>(null);

  /** L'heure de fin, selon l'horloge de cet appareil. */
  const echeance = useRef(0);
  const dernierSignal = useRef(0);
  const finVerifiee = useRef(false);
  /** Change à chaque décision : une réponse plus ancienne est alors ignorée. */
  const generation = useRef(0);

  const appliquer = useCallback((reponse: ReponseEtat) => {
    if (reponse.etat === "session_expiree") {
      const { pathname, search } = window.location;
      void ouvrirPage(
        adresseConnexion({
          message: "session-expiree",
          retour: pathname + search,
        }),
      );
      return;
    }
    if (reponse.etat === "panne") {
      // On garde ce qu'on savait déjà ; le minuteur continue.
      setEtat((actuel) => (actuel === "chargement" ? "panne" : actuel));
      return;
    }

    const secondes = "secondes" in reponse ? reponse.secondes : 0;
    if (reponse.etat === "ouvert" && secondes === 0) {
      setEtat("verrouille");
      setAvertir(false);
      return;
    }
    const finProche =
      reponse.etat === "ouvert" && secondes <= DELAI_AVERTISSEMENT;
    echeance.current = Date.now() + secondes * 1000;
    finVerifiee.current = finProche;
    setEtat(reponse.etat);
    setRestant(secondes);
    setAvertir(finProche);
    if (reponse.etat === "ouvert") setFenetre(null);
  }, []);

  const relire = useCallback(async () => {
    const depart = generation.current;
    const reponse = await demander(lireMonEspace);
    if (depart === generation.current) appliquer(reponse);
  }, [appliquer]);

  const envoyerCode = async (action: () => Promise<ReponseCode>) => {
    const depart = ++generation.current;
    const reponse = await demander(action);
    if (depart !== generation.current) return reponse;
    if (reponse.etat !== "code_faux" && reponse.etat !== "panne") {
      setEchecVerrouillage(false);
      if (reponse.etat === "ouvert") dernierSignal.current = Date.now();
      appliquer(reponse);
      annoncerAuxOnglets("change");
    }
    return reponse;
  };

  const verrouiller = async () => {
    const depart = ++generation.current;
    // Masqué tout de suite, sans attendre le serveur.
    setEtat("verrouille");
    setAvertir(false);
    setEchecVerrouillage(false);
    const reponse = await demander(verrouillerMonEspace);
    if (depart !== generation.current) return;
    if (reponse.etat === "panne") {
      // Le serveur le croit encore ouvert : on ne fait pas croire le contraire.
      finVerifiee.current = false;
      setEchecVerrouillage(true);
      setEtat(Date.now() < echeance.current ? "ouvert" : "verrouille");
      return;
    }
    appliquer(reponse);
    annoncerAuxOnglets("verrouille");
  };

  const prolonger = async () => {
    const depart = ++generation.current;
    const reponse = await demander(signalerMonActivite);
    if (depart !== generation.current) return true;
    if (reponse.etat === "panne") return false;
    dernierSignal.current = Date.now();
    appliquer(reponse);
    annoncerAuxOnglets("change");
    return true;
  };

  // Le compte à rebours, tant que l'espace est ouvert ou bloqué.
  useEffect(() => {
    if (etat !== "ouvert" && etat !== "bloque") return;
    const surSeconde = () => {
      const reste = Math.max(
        0,
        Math.ceil((echeance.current - Date.now()) / 1000),
      );
      setRestant(reste);
      if (reste === 0) {
        generation.current += 1;
        setEtat("verrouille");
        setAvertir(false);
        return;
      }
      if (
        etat === "ouvert" &&
        reste <= DELAI_AVERTISSEMENT &&
        !finVerifiee.current
      ) {
        // Un autre onglet a pu prolonger : on demande avant d'avertir.
        finVerifiee.current = true;
        void relire().then(() => {
          if (finVerifiee.current) setAvertir(true);
        });
      }
    };
    const minuterie = setInterval(surSeconde, 1000);
    // Au réveil de l'ordinateur ou au retour sur l'onglet.
    document.addEventListener("visibilitychange", surSeconde);
    return () => {
      clearInterval(minuterie);
      document.removeEventListener("visibilitychange", surSeconde);
    };
  }, [etat, relire]);

  // L'activité : clic, frappe ou défilement. Pendant l'avertissement, seul le
  // bouton « Rester ouvert » compte.
  useEffect(() => {
    if (etat !== "ouvert" || avertir) return;
    const surActivite = () => {
      const maintenant = Date.now();
      if (maintenant - dernierSignal.current < INTERVALLE_SIGNAL) return;
      if (maintenant >= echeance.current) return;
      dernierSignal.current = maintenant;
      const depart = generation.current;
      void demander(signalerMonActivite).then((reponse) => {
        if (depart === generation.current) appliquer(reponse);
      });
    };
    const options = { capture: true, passive: true };
    window.addEventListener("click", surActivite);
    window.addEventListener("keydown", surActivite);
    window.addEventListener("scroll", surActivite, options);
    return () => {
      window.removeEventListener("click", surActivite);
      window.removeEventListener("keydown", surActivite);
      window.removeEventListener("scroll", surActivite, options);
    };
  }, [etat, avertir, appliquer]);

  // Les autres onglets de ce navigateur.
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const canal = new BroadcastChannel(CANAL);
    canal.onmessage = ({ data }) => {
      if (data === "verrouille") {
        generation.current += 1;
        setAvertir(false);
        setEtat((actuel) => (actuel === "ouvert" ? "verrouille" : actuel));
      }
      void relire();
    };
    return () => canal.close();
  }, [relire]);

  return (
    <ContexteEspace
      value={{
        etat,
        restant,
        avertir: avertir && etat === "ouvert",
        echecVerrouillage,
        fenetre,
        setFenetre,
        appliquer,
        relire,
        creer: (code, confirmation) =>
          envoyerCode(() => creerMonEspace(code, confirmation, true)),
        ouvrir: (code) => envoyerCode(() => ouvrirMonEspace(code)),
        verrouiller,
        prolonger,
      }}
    >
      {children}
    </ContexteEspace>
  );
}

/** Reçoit l'état lu par le serveur au chargement de la page. */
export function InitialiserEspace({ reponse }: { reponse: ReponseEtat }) {
  const { appliquer } = useEspace();
  useEffect(() => appliquer(reponse), [reponse, appliquer]);
  return null;
}
