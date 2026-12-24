"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { EncadreErreur } from "@/components/encadre";
import { IconeReessayer, IconeRoue } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";

export function ErreurUtilisateurs() {
  const { refresh } = useRouter();
  const [enCours, demarrer] = useTransition();

  return (
    <EncadreErreur>
      <div className="grid justify-items-start gap-3">
        <p>
          Impossible de charger les utilisateurs. Vérifiez votre connexion puis
          réessayez.
        </p>
        <button
          type="button"
          disabled={enCours}
          onClick={() => demarrer(() => refresh())}
          className={boutonSecondaire}
        >
          {enCours ? <IconeRoue /> : <IconeReessayer />}
          Réessayer
        </button>
      </div>
    </EncadreErreur>
  );
}
