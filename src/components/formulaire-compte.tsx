"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { ChampsModifies } from "./champs-modifies";
import { EncadreErreur } from "./encadre";
import { IconeRoue } from "./icones";
import { boutonPrincipal } from "./styles";

export type EtatFormulaire<Champ extends string> = {
  /** Erreur qui concerne tout le formulaire. */
  message?: string;
  /** Erreurs sous les champs. */
  erreurs?: Partial<Record<Champ, string>>;
};

const AUCUN: ReadonlySet<string> = new Set();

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
  children: ReactNode;
};

/** Le cadre commun aux formulaires de compte : erreurs, blocage, bouton. */
export function FormulaireCompte<Champ extends string>({
  prefixe,
  etat,
  action,
  enCours,
  libelles,
  bouton,
  boutonEnCours,
  lies,
  children,
}: Props<Champ>) {
  const resume = useRef<HTMLDivElement>(null);
  // Une erreur s'efface dès que son champ change, jusqu'au prochain refus.
  const [saisie, setSaisie] = useState({ etat, champs: AUCUN });
  const modifies = saisie.etat === etat ? saisie.champs : AUCUN;
  const champsFautifs = (Object.keys(libelles) as Champ[]).filter(
    (champ) => etat.erreurs?.[champ] && !modifies.has(champ),
  );

  const surSaisie = (nom: string) => {
    if (!(nom in libelles)) return;
    const lie = lies?.[nom as Champ];
    setSaisie({ etat, champs: new Set([...modifies, nom, ...(lie ? [lie] : [])]) });
  };

  // Après un refus, le focus va sur le résumé des erreurs.
  useEffect(() => {
    resume.current?.focus();
  }, [etat]);

  return (
    <form
      action={action}
      noValidate
      onInput={(evenement) =>
        surSaisie((evenement.target as HTMLInputElement).name)
      }
      className="grid gap-4"
    >
      {etat.message && modifies.size === 0 && !enCours && (
        <EncadreErreur ref={resume}>{etat.message}</EncadreErreur>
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
        <ChampsModifies value={modifies}>{children}</ChampsModifies>
        <button type="submit" className={`${boutonPrincipal} w-full`}>
          {enCours && <IconeRoue />}
          {enCours ? boutonEnCours : bouton}
        </button>
      </fieldset>
    </form>
  );
}
