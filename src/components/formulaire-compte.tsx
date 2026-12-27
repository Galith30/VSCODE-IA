"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  champsModifies,
  erreursVisibles,
  noterModification,
  type EtatFormulaire,
} from "@/lib/comptes/erreurs";

import { ChampsModifies, SignalerSaisie } from "./champs-modifies";
import { EncadreErreur } from "./encadre";
import { IconeRoue } from "./icones";
import { boutonPrincipal } from "./styles";

export type { EtatFormulaire };

type Props<Champ extends string> = {
  /** Début de l'identifiant des champs : deux formulaires peuvent être en mémoire. */
  prefixe: string;
  etat: EtatFormulaire<Champ>;
  action: (formulaire: FormData) => void;
  enCours: boolean;
  libelles: Record<Champ, string>;
  bouton: string;
  boutonEnCours: string;
  /** Modifier le premier champ efface aussi l'erreur du second. */
  lies?: Partial<Record<NoInfer<Champ>, NoInfer<Champ>>>;
  /** À côté du bouton, comme « Annuler ». Sans lui, le bouton prend toute la largeur. */
  autreAction?: ReactNode;
  /** Bloque l'envoi seul, par exemple pendant la lecture d'un fichier. */
  attendre?: boolean;
  children: ReactNode;
};

/** Le cadre commun aux formulaires : erreurs, blocage, bouton. */
export function FormulaireCompte<Champ extends string>({
  prefixe,
  etat,
  action,
  enCours,
  libelles,
  bouton,
  boutonEnCours,
  lies,
  autreAction,
  attendre = false,
  children,
}: Props<Champ>) {
  const resume = useRef<HTMLDivElement>(null);
  const [saisie, setSaisie] = useState({
    etat,
    champs: new Set() as ReadonlySet<string>,
  });
  const visibles = erreursVisibles(etat, saisie);
  // Dans l'ordre de l'écran.
  const champsFautifs = (Object.keys(libelles) as Champ[]).filter((champ) =>
    visibles.champs.includes(champ),
  );

  const surSaisie = (nom: string) => {
    if (!(nom in libelles)) return;
    // À partir de la dernière valeur : un fichier signale deux champs de suite.
    setSaisie((actuelle) => noterModification(etat, actuelle, nom as Champ, lies));
  };

  // Après un refus, le focus va sur le résumé des erreurs.
  useEffect(() => {
    resume.current?.focus();
  }, [etat]);

  return (
    <form
      action={action}
      // React vide le formulaire après chaque envoi : une liste déroulante y
      // perdrait son choix, même après un refus.
      onReset={(evenement) => evenement.preventDefault()}
      noValidate
      // Pas « onInput » : le navigateur envoie « input » puis « change ». Dessiner
      // entre les deux rendrait à une liste déroulante son ancienne valeur.
      onChange={(evenement) =>
        surSaisie((evenement.target as Element as HTMLInputElement).name)
      }
      className="grid gap-4"
    >
      {visibles.message && !enCours && (
        <EncadreErreur ref={resume}>{visibles.message}</EncadreErreur>
      )}
      {champsFautifs.length > 0 && !enCours && (
        <EncadreErreur ref={resume}>
          <p className="font-semibold">
            {champsFautifs.length === 1
              ? "1 champ à corriger"
              : `${champsFautifs.length} champs à corriger`}
          </p>
          <ul>
            {champsFautifs.map((champ) => (
              <li key={champ}>
                <a
                  href={`#${prefixe}-${champ}`}
                  onClick={(evenement) => {
                    evenement.preventDefault();
                    document.getElementById(`${prefixe}-${champ}`)?.focus();
                  }}
                  className="inline-flex min-h-11 items-center underline underline-offset-2 md:min-h-6"
                >
                  {libelles[champ]}
                </a>
              </li>
            ))}
          </ul>
        </EncadreErreur>
      )}
      <fieldset disabled={enCours} className="grid min-w-0 gap-4">
        <ChampsModifies value={champsModifies(etat, saisie)}>
          <SignalerSaisie value={surSaisie}>{children}</SignalerSaisie>
        </ChampsModifies>
        <div className="grid gap-2 md:flex md:flex-wrap">
          <button
            type="submit"
            disabled={attendre}
            className={`${boutonPrincipal} ${autreAction ? "" : "w-full"}`}
          >
            {enCours && <IconeRoue />}
            {enCours ? boutonEnCours : bouton}
          </button>
          {/* Un lien n'est pas bloqué par « disabled ». */}
          {autreAction && (
            <div inert={enCours} className="grid">
              {autreAction}
            </div>
          )}
        </div>
      </fieldset>
    </form>
  );
}
