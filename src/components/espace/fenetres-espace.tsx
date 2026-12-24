"use client";

import { useEffect, useRef, useState } from "react";

import { EncadreErreur } from "@/components/encadre";
import { Fenetre } from "@/components/fenetre";
import { boutonPrincipal, boutonSecondaire } from "@/components/styles";

import { useEspace } from "./contexte-espace";
import { Anneau, RondCadenas } from "./elements";
import { FenetreCode } from "./fenetre-code";

/** Les fenêtres de l'espace personnel : une seule à la fois. */
export function FenetresEspace() {
  const { etat, avertir, fenetre, setFenetre } = useEspace();

  if (avertir) return <Avertissement />;
  if (etat !== "verrouille" && etat !== "bloque") return null;
  if (fenetre === "code") return <FenetreCode />;
  if (fenetre === "oublie") {
    return <CodeOublie onFermer={() => setFenetre("code")} />;
  }
  return null;
}

function CodeOublie({ onFermer }: { onFermer: () => void }) {
  return (
    <Fenetre
      id="code-oublie"
      titre="Code oublié ?"
      icone={<RondCadenas />}
      onFermer={onFermer}
    >
      <p>
        Votre code ne peut pas être récupéré. Votre espace reste verrouillé et{" "}
        <strong>vos documents ne sont pas perdus</strong>.
      </p>
      <p className="text-text-muted">
        Vous pouvez continuer à utiliser la bibliothèque partagée. Si le code
        vous revient, saisissez-le simplement.
      </p>
      <button
        type="button"
        onClick={onFermer}
        className={`${boutonPrincipal} md:justify-self-end`}
      >
        J&apos;ai compris
      </button>
    </Fenetre>
  );
}

/** Une minute avant le verrouillage automatique. Échap garde l'espace ouvert. */
function Avertissement() {
  const { restant, prolonger, verrouiller } = useEspace();
  const [enCours, setEnCours] = useState(false);
  const [echec, setEchec] = useState(false);
  const boutonRester = useRef<HTMLButtonElement>(null);

  useEffect(() => boutonRester.current?.focus(), []);

  const rester = async () => {
    if (enCours) return;
    setEnCours(true);
    setEchec(!(await prolonger()));
    setEnCours(false);
  };

  // Lu à voix haute toutes les 20 secondes, et non chaque seconde.
  const annonce = Math.ceil(restant / 20) * 20;

  return (
    <Fenetre
      id="avertissement"
      role="alertdialog"
      titre="Votre espace va se verrouiller"
      icone={<Anneau restant={restant} />}
      onFermer={rester}
    >
      <p aria-hidden="true">
        Votre espace personnel va se verrouiller dans{" "}
        <strong className="tabular-nums">{restant}</strong> seconde
        {restant > 1 ? "s" : ""}.
      </p>
      <p role="status" className="sr-only">
        Votre espace personnel va se verrouiller dans {annonce} secondes.
      </p>
      {echec && (
        <EncadreErreur>
          Impossible de garder l&apos;espace ouvert. Vérifiez votre connexion
          puis réessayez.
        </EncadreErreur>
      )}
      <div className="grid gap-2 md:flex md:flex-row-reverse">
        {/* Jamais désactivé : il perdrait le focus. */}
        <button
          ref={boutonRester}
          type="button"
          onClick={rester}
          className={boutonPrincipal}
        >
          Rester ouvert
        </button>
        <button
          type="button"
          onClick={() => void verrouiller()}
          className={boutonSecondaire}
        >
          Verrouiller maintenant
        </button>
      </div>
    </Fenetre>
  );
}
