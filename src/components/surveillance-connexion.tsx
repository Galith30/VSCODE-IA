"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { EncadreErreur } from "@/components/encadre";
import { Fenetre } from "@/components/fenetre";
import { boutonPrincipal } from "@/components/styles";
import { adresseConnexion } from "@/lib/adresses";
import type { ReponseConnexion } from "@/lib/comptes/duree-connexion";
import {
  VUE_CONNEXION,
  creerSuiviConnexion,
} from "@/lib/comptes/suivi-connexion";
import { ouvrirPage } from "@/lib/ouvrir-page";

/** Relie les onglets d'un même navigateur, qui partagent la même connexion. */
const CANAL = "nexamind-connexion";

async function appeler(action: "lire" | "activite"): Promise<ReponseConnexion> {
  const reponse = await fetch("/api/connexion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });
  if (!reponse.ok) throw new Error("Réponse inattendue");
  return reponse.json();
}

/** Déconnecte après 30 minutes sans activité, en prévenant une minute avant. */
export function SurveillanceConnexion() {
  const canal = useRef<BroadcastChannel | null>(null);
  const [suivi] = useState(() =>
    creerSuiviConnexion({
      actions: {
        lire: () => appeler("lire"),
        signaler: () => appeler("activite"),
      },
      annoncer: (secondes) => canal.current?.postMessage(secondes),
      expirer: () => {
        const { pathname, search } = window.location;
        void ouvrirPage(
          adresseConnexion({ message: "inactivite", retour: pathname + search }),
        );
      },
    }),
  );
  const { avertir, restant } = useSyncExternalStore(
    suivi.abonner,
    suivi.lireVue,
    () => VUE_CONNEXION,
  );

  useEffect(() => {
    const { surSeconde, surActivite } = suivi;
    const options = { capture: true, passive: true };
    suivi.demarrer();
    const minuterie = setInterval(surSeconde, 1000);
    // Au réveil de l'ordinateur ou au retour sur l'onglet.
    document.addEventListener("visibilitychange", surSeconde);
    window.addEventListener("click", surActivite);
    window.addEventListener("keydown", surActivite);
    window.addEventListener("scroll", surActivite, options);
    return () => {
      clearInterval(minuterie);
      document.removeEventListener("visibilitychange", surSeconde);
      window.removeEventListener("click", surActivite);
      window.removeEventListener("keydown", surActivite);
      window.removeEventListener("scroll", surActivite, options);
    };
  }, [suivi]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const ouvert = new BroadcastChannel(CANAL);
    canal.current = ouvert;
    ouvert.onmessage = ({ data }) => suivi.surMessage(Number(data));
    return () => {
      canal.current = null;
      ouvert.close();
    };
  }, [suivi]);

  if (!avertir) return null;
  return <Avertissement restant={restant} rester={suivi.rester} />;
}

/** Échap garde la connexion, comme le bouton. */
function Avertissement({
  restant,
  rester,
}: {
  restant: number;
  rester: () => Promise<boolean>;
}) {
  const [enCours, setEnCours] = useState(false);
  const [echec, setEchec] = useState(false);
  const bouton = useRef<HTMLButtonElement>(null);
  useEffect(() => bouton.current?.focus(), []);

  const demander = async () => {
    if (enCours) return;
    setEnCours(true);
    setEchec(!(await rester()));
    setEnCours(false);
  };
  // Lu à voix haute toutes les 20 secondes, et non chaque seconde.
  const annonce = Math.ceil(restant / 20) * 20;

  return (
    <Fenetre
      id="connexion-inactive"
      role="alertdialog"
      titre="Êtes-vous toujours là ?"
      onFermer={demander}
    >
      <p aria-hidden="true">
        Sans action de votre part, vous serez déconnecté dans{" "}
        <strong className="tabular-nums">{restant}</strong> seconde
        {restant > 1 ? "s" : ""}.
      </p>
      <p role="status" className="sr-only">
        Sans action de votre part, vous serez déconnecté dans {annonce}{" "}
        secondes.
      </p>
      {echec && (
        <EncadreErreur>
          Impossible de garder la connexion. Vérifiez votre réseau puis
          réessayez.
        </EncadreErreur>
      )}
      {/* Jamais désactivé : il perdrait le focus. */}
      <button
        ref={bouton}
        type="button"
        onClick={demander}
        className={`${boutonPrincipal} md:justify-self-end`}
      >
        Rester connecté
      </button>
    </Fenetre>
  );
}
