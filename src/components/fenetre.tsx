"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

import { IconeFermer } from "./icones";

type Props = {
  /** Sert d'identifiant pour le titre. */
  id: string;
  titre: string;
  icone?: ReactNode;
  role?: "alertdialog";
  description?: ReactNode;
  /** Échap, et ✕ s'il est affiché. */
  onFermer: () => void;
  /** Le nom du bouton ✕ ; sans lui, le bouton est absent. */
  libelleFermer?: string;
  children: ReactNode;
};

/**
 * Une fenêtre par-dessus la page, en bas de l'écran sur téléphone. Elle s'ouvre
 * en s'affichant ; le navigateur garde le focus dedans, puis le rend.
 */
export function Fenetre({
  id,
  titre,
  icone,
  role,
  description,
  onFermer,
  libelleFermer,
  children,
}: Props) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const affichee = useRef(false);

  useLayoutEffect(() => {
    const element = fenetre.current;
    affichee.current = true;
    if (element && !element.open) element.showModal();
    return () => {
      affichee.current = false;
      element?.close();
    };
  }, []);

  return (
    <dialog
      ref={fenetre}
      role={role}
      aria-labelledby={`${id}-titre`}
      aria-describedby={description ? `${id}-description` : undefined}
      onCancel={(evenement) => {
        evenement.preventDefault();
        onFermer();
      }}
      // Au second Échap, le navigateur peut fermer sans demander : tant que
      // l'application l'affiche, la fenêtre revient.
      onClose={(evenement) => {
        const element = evenement.currentTarget;
        if (affichee.current && !element.open) element.showModal();
      }}
      className="mx-auto mt-auto mb-0 max-h-dvh w-full max-w-none overflow-y-auto rounded-t-lg bg-surface p-5 text-text shadow-float backdrop:bg-veil md:m-auto md:max-w-[440px] md:rounded-lg md:p-6"
    >
      <div className="grid gap-4">
        <div className="flex items-start gap-3">
          {icone}
          <div className="min-w-0 flex-1 self-center">
            <h2 id={`${id}-titre`} className="text-h2 wrap-anywhere">
              {titre}
            </h2>
            {description && (
              <div id={`${id}-description`} className="text-text-muted">
                {description}
              </div>
            )}
          </div>
          {libelleFermer && (
            <button
              type="button"
              onClick={onFermer}
              className="-mt-1.5 -mr-2 grid size-11 shrink-0 place-items-center rounded-md text-text-muted hover:bg-background hover:text-text"
            >
              <IconeFermer />
              <span className="sr-only">{libelleFermer}</span>
            </button>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}
