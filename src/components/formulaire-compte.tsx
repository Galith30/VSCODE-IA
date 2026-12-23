"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { EncadreErreur } from "./encadre";
import { IconeRoue } from "./icones";
import { boutonPrincipal } from "./styles";

export type EtatFormulaire<Champ extends string> = {
  /** Erreur qui concerne tout le formulaire. */
  message?: string;
  /** Erreurs sous les champs. */
  erreurs?: Partial<Record<Champ, string>>;
};

type Props<Champ extends string> = {
  /** Début de l'identifiant des champs : deux formulaires peuvent être en mémoire. */
  prefixe: string;
  etat: EtatFormulaire<Champ>;
  action: (formulaire: FormData) => void;
  enCours: boolean;
  libelles: Record<Champ, string>;
  bouton: string;
  boutonEnCours: string;
  children: ReactNode;
};

/** Le cadre commun à la connexion et à l'inscription : erreurs, blocage, bouton. */
export function FormulaireCompte<Champ extends string>({
  prefixe,
  etat,
  action,
  enCours,
  libelles,
  bouton,
  boutonEnCours,
  children,
}: Props<Champ>) {
  const resume = useRef<HTMLDivElement>(null);
  const champsFautifs = (Object.keys(libelles) as Champ[]).filter(
    (champ) => etat.erreurs?.[champ],
  );

  // Après un refus, le focus va sur le résumé des erreurs.
  useEffect(() => {
    resume.current?.focus();
  }, [etat]);

  return (
    <form action={action} noValidate className="grid gap-4">
      {etat.message && !enCours && (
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
        {children}
        <button type="submit" className={`${boutonPrincipal} w-full`}>
          {enCours && <IconeRoue />}
          {enCours ? boutonEnCours : bouton}
        </button>
      </fieldset>
    </form>
  );
}
