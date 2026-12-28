"use client";

import { useActionState } from "react";

import { deconnecter } from "@/app/(application)/actions";
import { adresseConnexion } from "@/lib/adresses";
import { ouvrirPage } from "@/lib/ouvrir-page";

import { EncadreErreur } from "./encadre";
import { useEspace } from "./espace/contexte-espace";
import { IconeDeconnexion, IconeRoue } from "./icones";
import { boutonSecondaire } from "./styles";

export function BoutonDeconnexion() {
  const { masquer } = useEspace();
  const [echec, action, enCours] = useActionState(async () => {
    try {
      if (!(await deconnecter())) return true;
    } catch {
      return true;
    }
    // La base a refermé l'espace avec la session ; tous les onglets le masquent.
    masquer();
    return ouvrirPage(adresseConnexion({ message: "deconnecte" }));
  }, false);

  return (
    <form action={action} className="grid gap-2">
      {echec && !enCours && (
        <EncadreErreur>
          Impossible de vous déconnecter. Vérifiez votre connexion puis
          réessayez.
        </EncadreErreur>
      )}
      <button
        type="submit"
        disabled={enCours}
        // Une saisie en cours serait perdue : voir garde-saisie.tsx.
        data-quitte=""
        className={`${boutonSecondaire} w-full`}
      >
        {enCours ? <IconeRoue /> : <IconeDeconnexion />}
        {enCours ? "Déconnexion…" : "Se déconnecter"}
      </button>
    </form>
  );
}
