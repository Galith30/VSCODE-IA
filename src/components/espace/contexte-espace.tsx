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
  doitRedemander,
  doitSignaler,
  lireAffichage,
  secondesRestantes,
  suiteDuMinuteur,
  type ReponseCode,
  type ReponseEtat,
} from "@/lib/espace/etat";
import { ouvrirPage } from "@/lib/ouvrir-page";

/** Relie les onglets d'un même navigateur, qui partagent la même session. */
const CANAL = "nexamind-espace";
/** Entre deux essais de verrouillage, quand le serveur ne répond pas. */
const DELAI_NOUVEL_ESSAI = 3000;
/** Le canal de cet onglet : un message ne revient pas à celui qui l'envoie. */
let canalOnglet: BroadcastChannel | null = null;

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
  /** L'espace est masqué ici, mais le serveur n'a pas confirmé. */
  echecVerrouillage: boolean;
  /** Une création a été refusée : l'espace existait déjà, avec son premier code. */
  dejaCree: boolean;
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
  canalOnglet?.postMessage(message);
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
  const [dejaCree, setDejaCree] = useState(false);
  const [fenetre, setFenetre] = useState<Espace["fenetre"]>(null);

  /** L'heure de fin, selon l'horloge de cet appareil. */
  const echeance = useRef(0);
  const dernierSignal = useRef(0);
  const finVerifiee = useRef(false);
  /** Un verrouillage demandé attend le serveur : rien ne rouvre l'écran. */
  const enAttente = useRef(false);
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

    const affichage = lireAffichage(reponse);
    if (affichage.etat === "ouvert" && enAttente.current) return;
    echeance.current = Date.now() + affichage.secondes * 1000;
    finVerifiee.current = affichage.avertir;
    setEtat(affichage.etat);
    setRestant(affichage.secondes);
    setAvertir(affichage.avertir);
    if (affichage.etat === "ouvert") {
      setFenetre(null);
      setDejaCree(false);
    } else {
      enAttente.current = false;
      setEchecVerrouillage(false);
    }
  }, []);

  const relire = useCallback(async () => {
    const depart = generation.current;
    const reponse = await demander(lireMonEspace);
    if (depart === generation.current) appliquer(reponse);
  }, [appliquer]);

  const verrouiller = async () => {
    const depart = ++generation.current;
    // Masqué tout de suite, dans tous les onglets, sans attendre le serveur.
    enAttente.current = true;
    setEtat("verrouille");
    setAvertir(false);
    const reponse = await demander(verrouillerMonEspace);
    // Même si un code a été envoyé entre-temps, les autres onglets doivent savoir.
    annoncerAuxOnglets("verrouille");
    if (depart !== generation.current) return;
    if (reponse.etat === "panne") {
      // La base le croit encore ouvert : on le dit, et on redemande.
      const redemander = doitRedemander(echeance.current, Date.now());
      enAttente.current = redemander;
      setEchecVerrouillage(redemander);
      return;
    }
    appliquer(reponse);
  };

  const envoyerCode = async (action: () => Promise<ReponseCode>) => {
    const depart = ++generation.current;
    const reponse = await demander(action);
    if (reponse.etat === "existe_deja") {
      // La première création a pu ouvrir l'espace sans que l'écran le sache. On
      // le referme : le premier code est demandé pendant qu'on s'en souvient.
      setDejaCree(true);
      await verrouiller();
      return reponse;
    }
    if (depart !== generation.current) return reponse;
    if (reponse.etat !== "code_faux" && reponse.etat !== "panne") {
      // Le bon code vient de rouvrir l'espace : plus rien à verrouiller.
      enAttente.current = false;
      setEchecVerrouillage(false);
      if (reponse.etat === "ouvert") dernierSignal.current = Date.now();
      appliquer(reponse);
      annoncerAuxOnglets("change");
    }
    return reponse;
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
      const reste = secondesRestantes(echeance.current, Date.now());
      const suite = suiteDuMinuteur(etat, reste);
      setRestant(reste);
      if (suite === "fin") {
        generation.current += 1;
        setEtat("verrouille");
        setAvertir(false);
        setEchecVerrouillage(false);
        // Une prolongation a pu arriver à temps dans la base, d'ici ou d'un
        // autre onglet : l'écran masque d'abord, puis suit sa réponse.
        void relire();
        return;
      }
      if (suite === "avertir" && !finVerifiee.current) {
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

  // Un verrouillage sans réponse est redemandé jusqu'à ce que la base confirme,
  // ou que l'échéance l'ait fait à sa place.
  useEffect(() => {
    if (!echecVerrouillage) return;
    let occupe = false;
    const redemander = async () => {
      if (occupe) return;
      if (!doitRedemander(echeance.current, Date.now())) {
        enAttente.current = false;
        setEchecVerrouillage(false);
        return;
      }
      occupe = true;
      const depart = generation.current;
      const reponse = await demander(verrouillerMonEspace);
      occupe = false;
      if (reponse.etat === "panne" || depart !== generation.current) return;
      appliquer(reponse);
      annoncerAuxOnglets("verrouille");
    };
    const minuterie = setInterval(() => void redemander(), DELAI_NOUVEL_ESSAI);
    return () => clearInterval(minuterie);
  }, [echecVerrouillage, appliquer]);

  // L'activité : clic, frappe ou défilement. Pendant l'avertissement, seul le
  // bouton « Rester ouvert » compte.
  useEffect(() => {
    if (etat !== "ouvert" || avertir) return;
    const surActivite = () => {
      const maintenant = Date.now();
      if (!doitSignaler(maintenant, dernierSignal.current, echeance.current)) {
        return;
      }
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
    canalOnglet = canal;
    canal.onmessage = ({ data }) => {
      if (data === "verrouille") {
        generation.current += 1;
        setAvertir(false);
        setEchecVerrouillage(false);
        setEtat((actuel) => (actuel === "ouvert" ? "verrouille" : actuel));
      }
      void relire();
    };
    return () => {
      canalOnglet = null;
      canal.close();
    };
  }, [relire]);

  return (
    <ContexteEspace
      value={{
        etat,
        restant,
        avertir: avertir && etat === "ouvert",
        echecVerrouillage,
        dejaCree,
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
