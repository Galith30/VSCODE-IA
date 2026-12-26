"use client";

import Link from "next/link";

import {
  IconeCadenas,
  IconeCadenasOuvert,
  IconeReessayer,
} from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { ESPACE } from "@/lib/adresses";

import { useEspace } from "./contexte-espace";
import { Anneau } from "./elements";

const carte = "grid gap-2 rounded-lg border p-3";
const ambre = `${carte} border-personal-border bg-personal-soft`;
const titre = "flex items-center gap-2 text-label font-semibold";

/** L'état de l'espace personnel, toujours visible en bas du menu. */
export function Coffre({ fermerMenu }: { fermerMenu: () => void }) {
  const espace = useEspace();

  if (espace.etat === "chargement") {
    return <div className="h-28 animate-skeleton rounded-lg bg-skeleton" />;
  }

  if (espace.etat === "panne") {
    return (
      <div className={`${carte} border-danger-border bg-danger-soft`}>
        <p className="text-small text-danger">
          Impossible de charger votre espace personnel.
        </p>
        <button
          type="button"
          onClick={() => void espace.relire()}
          className={boutonSecondaire}
        >
          <IconeReessayer />
          Réessayer
        </button>
      </div>
    );
  }

  if (espace.etat === "a_creer") {
    return (
      <div className={ambre}>
        <p className={`${titre} text-personal`}>
          <IconeCadenas />
          Espace personnel
        </p>
        <p className="text-small text-text-muted">
          Créez votre espace pour ranger vos dossiers clients à l&apos;abri.
        </p>
        <Link href={ESPACE} onClick={fermerMenu} className={boutonSecondaire}>
          Créer mon espace
        </Link>
      </div>
    );
  }

  const ouvert = espace.etat === "ouvert";
  const minutes = Math.ceil(espace.restant / 60);

  return (
    <div
      className={
        ouvert ? `${carte} border-success-border bg-success-soft` : ambre
      }
    >
      <p className={`${titre} ${ouvert ? "text-success" : "text-personal"}`}>
        {ouvert ? <IconeCadenasOuvert /> : <IconeCadenas />}
        {ouvert ? "Espace perso ouvert" : "Espace perso verrouillé"}
      </p>
      {ouvert ? (
        <div className="flex items-center gap-2.5">
          <Anneau restant={espace.restant} />
          <p className="text-small text-text-muted">
            Se verrouille dans {minutes} min sans activité.
          </p>
        </div>
      ) : (
        <p className="text-small text-text-muted">
          Vos dossiers clients sont masqués.
        </p>
      )}
      <EchecVerrouillage />
      {/* Un seul bouton pour les deux états : il garde le focus. */}
      <button
        type="button"
        onClick={() => {
          if (ouvert) {
            void espace.verrouiller();
          } else {
            fermerMenu();
            espace.setFenetre("code");
          }
        }}
        className={boutonSecondaire}
      >
        {ouvert ? <IconeCadenas /> : <IconeCadenasOuvert />}
        {ouvert ? "Verrouiller" : "Ouvrir"}
        <span className="sr-only"> mon espace personnel</span>
      </button>
    </div>
  );
}

/** Tant que le serveur n'a pas confirmé un verrouillage demandé. */
export function EchecVerrouillage() {
  const { echecVerrouillage } = useEspace();
  if (!echecVerrouillage) return null;
  return (
    <p role="alert" className="text-small text-danger">
      Votre espace est masqué, mais le serveur ne répond pas. Nous réessayons de
      le verrouiller : gardez cette page ouverte.
    </p>
  );
}

/** L'état de l'espace, dans la barre du haut sur tablette et téléphone. */
export function EtatEspace() {
  const { etat } = useEspace();
  if (etat !== "ouvert" && etat !== "verrouille" && etat !== "bloque") {
    return null;
  }
  const ouvert = etat === "ouvert";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-small leading-none ${
        ouvert
          ? "border-success-border bg-success-soft text-success"
          : "border-personal-border bg-personal-soft text-personal"
      }`}
    >
      {ouvert ? (
        <IconeCadenasOuvert className="size-3.5" />
      ) : (
        <IconeCadenas className="size-3.5" />
      )}
      <span className="sr-only">Espace personnel : </span>
      {ouvert ? "Ouvert" : "Verrouillé"}
    </span>
  );
}
