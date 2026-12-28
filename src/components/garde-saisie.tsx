"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { departEnCours } from "@/lib/ouvrir-page";

import { FenetreConfirmation } from "./fenetre-confirmation";
import { boutonPrincipal, boutonSecondaire } from "./styles";

/** La partie utile de l'API Navigation, que TypeScript ne connaît pas encore. */
type EvenementNavigation = Event & {
  navigationType: "push" | "replace" | "reload" | "traverse";
  destination: { key: string; sameDocument: boolean };
};
type Navigation = EventTarget & { traverseTo: (cle: string) => unknown };
const lireNavigation = () =>
  (window as { navigation?: Navigation }).navigation;

/** Le lien ou le bouton cliqué, s'il fait quitter la page dans cet onglet. */
function trouverDepart(evenement: MouseEvent): HTMLElement | null {
  const element = (evenement.target as Element).closest<HTMLElement>(
    "a[href], [data-quitte]",
  );
  if (!(element instanceof HTMLAnchorElement)) return element;
  // Ctrl + clic ouvre un autre onglet ; « #titre » reste sur la page.
  const ailleurs =
    evenement.ctrlKey ||
    evenement.metaKey ||
    evenement.shiftKey ||
    evenement.altKey ||
    (element.target !== "" && element.target !== "_self");
  const surPlace = element.getAttribute("href")?.startsWith("#");
  return ailleurs || surPlace ? null : element;
}

type Props = {
  /** La page contient des changements qui ne sont pas enregistrés. */
  actif: boolean;
  /** « Quitter » a été choisi : la saisie peut être oubliée. */
  onQuitter: () => void;
};

/**
 * Demande « Quitter sans enregistrer ? » avant un lien, « Se déconnecter » ou la
 * flèche Retour. Pour fermer ou recharger l'onglet, seul le navigateur peut
 * demander, avec ses propres mots. Une déconnexion automatique n'est pas retenue.
 */
export function GardeSaisie({ actif, onQuitter }: Props) {
  const [depart, setDepart] = useState<{ continuer: () => void } | null>(null);
  /** « Quitter » vient d'être choisi : ce départ-là ne se demande plus. */
  const accepte = useRef(false);

  // Next.js garde la page quittée en mémoire : au retour, la fenêtre est fermée.
  useLayoutEffect(() => () => setDepart(null), []);

  useEffect(() => {
    if (!actif) return;
    const navigation = lireNavigation();

    // Avant React et Next.js, qui changeraient déjà de page.
    const surClic = (evenement: MouseEvent) => {
      if (accepte.current) return;
      const element = trouverDepart(evenement);
      if (!element) return;
      evenement.preventDefault();
      evenement.stopPropagation();
      setDepart({ continuer: () => element.click() });
    };
    const surNavigation = (evenement: Event) => {
      const { navigationType, destination, cancelable } =
        evenement as EvenementNavigation;
      // Hors de l'application, « beforeunload » demande déjà. Un second retour
      // aussitôt après le premier ne peut pas être annulé : le navigateur l'interdit.
      if (
        accepte.current ||
        navigationType !== "traverse" ||
        !destination.sameDocument ||
        !cancelable
      ) {
        return;
      }
      evenement.preventDefault();
      setDepart({ continuer: () => navigation?.traverseTo(destination.key) });
    };
    const surFermeture = (evenement: BeforeUnloadEvent) => {
      if (!departEnCours()) evenement.preventDefault();
    };
    // Le départ a échoué, par exemple sans réseau : on surveille de nouveau.
    const surGeste = () => {
      accepte.current = false;
    };

    document.addEventListener("click", surClic, true);
    document.addEventListener("pointerdown", surGeste, true);
    document.addEventListener("keydown", surGeste, true);
    navigation?.addEventListener("navigate", surNavigation);
    window.addEventListener("beforeunload", surFermeture);
    return () => {
      document.removeEventListener("click", surClic, true);
      document.removeEventListener("pointerdown", surGeste, true);
      document.removeEventListener("keydown", surGeste, true);
      navigation?.removeEventListener("navigate", surNavigation);
      window.removeEventListener("beforeunload", surFermeture);
    };
  }, [actif]);

  if (!depart) return null;
  return (
    <FenetreConfirmation
      id="quitter"
      titre="Quitter sans enregistrer ?"
      description="Vos modifications seront perdues."
      action={
        <button
          type="button"
          onClick={() => {
            // La fenêtre fermée d'abord, pour que la page réponde de nouveau.
            flushSync(() => setDepart(null));
            accepte.current = true;
            onQuitter();
            depart.continuer();
          }}
          className={boutonSecondaire}
        >
          Quitter
        </button>
      }
      retour="Rester sur la page"
      apparenceRetour={boutonPrincipal}
      onRetour={() => setDepart(null)}
    />
  );
}
