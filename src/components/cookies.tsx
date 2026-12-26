"use client";

import { useEffect, useRef, useState } from "react";

import { IconeConstellation } from "./icones";
import { boutonPrincipal, boutonSecondaire, lien } from "./styles";

const ID = "cookies";
/** Gardé dans ce navigateur seulement, pour ne pas réafficher la fenêtre. */
const CLE_DEJA_VU = "nexamind-cookies-vu";

/**
 * Une information, pas une demande d'accord : l'application n'utilise que les
 * cookies de connexion et d'activité, indispensables. Si un cookie facultatif est ajouté un
 * jour (mesure d'audience, publicité), il faudra un vrai choix « Refuser ».
 */
export function FenetreCookies() {
  const fenetre = useRef<HTMLDialogElement>(null);
  const boutonCompris = useRef<HTMLButtonElement>(null);
  const [details, setDetails] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(CLE_DEJA_VU)) return;
    } catch {
      // Stockage bloqué par le navigateur : on affiche l'information.
    }
    if (fenetre.current?.open) return;
    fenetre.current?.showModal();
    boutonCompris.current?.focus();
  }, []);

  const retenir = () => {
    setDetails(false);
    try {
      localStorage.setItem(CLE_DEJA_VU, "oui");
    } catch {
      // Sans stockage, la fenêtre reviendra à la prochaine visite.
    }
  };

  return (
    <dialog
      ref={fenetre}
      id={ID}
      aria-labelledby="cookies-titre"
      aria-describedby="cookies-texte"
      onClose={retenir}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[640px] overflow-y-auto rounded-lg bg-surface p-5 text-text shadow-float backdrop:bg-veil md:p-8"
    >
      <div className="grid gap-5">
        <span className="grid size-16 place-items-center justify-self-center rounded-lg bg-primary text-on-primary">
          <IconeConstellation className="size-10" />
        </span>
        <h2
          id="cookies-titre"
          className="text-center text-h1-phone text-primary md:text-h1"
        >
          NexaMind AI respecte votre vie privée
        </h2>
        <div id="cookies-texte" className="grid gap-3">
          <p>
            NexaMind AI utilise uniquement les cookies nécessaires à votre
            connexion. Aucun cookie ne sert à la publicité ni à mesurer votre
            navigation.
          </p>
          <p>
            Vous pouvez relire cette information à tout moment avec le lien
            «&nbsp;Cookies&nbsp;».
          </p>
        </div>
        <div
          id="cookies-details"
          hidden={!details}
          className="rounded-md border border-border bg-surface-sunken px-3.5 py-3"
        >
          <ul className="grid gap-2">
            <li>
              <strong>Le cookie de connexion</strong> vous évite de retaper
              votre mot de passe à chaque page. Il est effacé quand vous vous
              déconnectez ou quand vous fermez le navigateur.
            </li>
            <li>
              <strong>Le cookie d&apos;activité</strong> retient l&apos;heure de
              votre dernière action, pour vous déconnecter après 30 minutes sans
              activité. Il est effacé en même temps que le premier.
            </li>
            <li>
              <strong>Un repère dans ce navigateur</strong> retient que vous
              avez lu ce message.
            </li>
            <li>
              <strong>Un numéro au hasard</strong>, changé à chaque ouverture de
              votre espace personnel, aide vos onglets à se verrouiller
              ensemble. Il ne dit rien de vous.
            </li>
          </ul>
          <p className="mt-2">
            Comme ils servent seulement au fonctionnement de l&apos;application,
            il n&apos;y a rien à accepter ni à refuser.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            aria-expanded={details}
            aria-controls="cookies-details"
            onClick={() => setDetails(!details)}
            className={boutonSecondaire}
          >
            {details ? "Masquer les détails" : "En savoir plus"}
          </button>
          <button
            ref={boutonCompris}
            type="button"
            onClick={() => fenetre.current?.close()}
            className={boutonPrincipal}
          >
            J&apos;ai compris
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** Rouvre la fenêtre, placée une seule fois dans la page par le layout principal. */
export function LienCookies() {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => {
        const fenetre = document.getElementById(ID);
        if (fenetre instanceof HTMLDialogElement) fenetre.showModal();
      }}
      className={`${lien} justify-self-start text-small`}
    >
      Cookies
    </button>
  );
}
