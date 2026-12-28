"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { EncadreErreur } from "./encadre";
import { Fenetre } from "./fenetre";

type Props = {
  id: string;
  titre: string;
  /** Ce qui va se passer, en une phrase. */
  description: ReactNode;
  erreur?: string;
  /** Le bouton qui agit, déjà dessiné. */
  action: ReactNode;
  /** Le bouton qui ne change rien. Le clavier y est à l'ouverture, et Échap fait pareil. */
  retour: string;
  apparenceRetour: string;
  onRetour: () => void;
};

/** Demande une confirmation avant une action qui fait perdre quelque chose. */
export function FenetreConfirmation({
  id,
  titre,
  description,
  erreur,
  action,
  retour,
  apparenceRetour,
  onRetour,
}: Props) {
  const bouton = useRef<HTMLButtonElement>(null);
  useEffect(() => bouton.current?.focus(), []);

  return (
    <Fenetre
      id={id}
      role="alertdialog"
      titre={titre}
      description={description}
      onFermer={onRetour}
    >
      {erreur && <EncadreErreur>{erreur}</EncadreErreur>}
      <div className="grid gap-2 md:flex md:justify-end">
        {action}
        <button
          ref={bouton}
          type="button"
          onClick={onRetour}
          className={apparenceRetour}
        >
          {retour}
        </button>
      </div>
    </Fenetre>
  );
}
