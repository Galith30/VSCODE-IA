"use client";

import { useEffect, useRef, useState } from "react";

import { EncadreErreur } from "@/components/encadre";
import { CasesCode, focaliserCase } from "@/components/espace/cases-code";
import { useEspace } from "@/components/espace/contexte-espace";
import { RappelCode, RondCadenas } from "@/components/espace/elements";
import { IconeAlerte, IconeRoue } from "@/components/icones";
import { boutonPrincipal } from "@/components/styles";
import { CASES_VIDES, codeComplet } from "@/lib/espace/code";

const ID_CODE = "creer-code";
const ID_CONFIRMATION = "creer-confirmation";

/** Le premier accès : choisir un code définitif, en le tapant deux fois. */
export function FormulaireCreation() {
  const { creer } = useEspace();
  const [code, setCode] = useState(CASES_VIDES);
  const [confirmation, setConfirmation] = useState(CASES_VIDES);
  const [compris, setCompris] = useState(false);
  const [differents, setDifferents] = useState(false);
  const [echec, setEchec] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const encadre = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (echec) encadre.current?.focus();
  }, [echec]);

  // Next.js garde en mémoire la page quittée : un code non envoyé n'y reste pas.
  useEffect(
    () => () => {
      setCode(CASES_VIDES);
      setConfirmation(CASES_VIDES);
      setCompris(false);
      setDifferents(false);
    },
    [],
  );

  const premier = codeComplet(code);
  const second = codeComplet(confirmation);
  const raison =
    !premier || !second
      ? "Saisissez et confirmez votre code, puis cochez la case."
      : !compris
        ? "Cochez la case pour continuer."
        : null;

  const envoyer = async () => {
    if (enCours || !premier || !second || !compris) return;
    setEchec(false);
    if (premier !== second) {
      setDifferents(true);
      setConfirmation(CASES_VIDES);
      focaliserCase(ID_CONFIRMATION);
      return;
    }
    setEnCours(true);
    const reponse = await creer(premier, second);
    setEnCours(false);
    if (reponse.etat === "panne") setEchec(true);
  };

  return (
    <form
      noValidate
      onSubmit={(evenement) => {
        evenement.preventDefault();
        void envoyer();
      }}
      className="mx-auto grid w-full max-w-[560px] gap-4 rounded-lg border border-border bg-surface p-4 shadow-flat md:p-6"
    >
      <div className="flex items-center gap-3">
        <RondCadenas />
        <div className="min-w-0">
          <h2 className="text-h2">Créez votre code personnel</h2>
          <p className="text-text-muted">
            Ce code à 6 chiffres protège vos dossiers clients.
          </p>
        </div>
      </div>
      <RappelCode>
        Il est <strong>unique, non modifiable et non récupérable</strong>.
        Évitez votre date de naissance ou 123456.
      </RappelCode>
      {echec && (
        <EncadreErreur ref={encadre}>
          Impossible de créer votre espace. Vérifiez votre connexion puis
          réessayez.
        </EncadreErreur>
      )}

      <fieldset disabled={enCours} className="grid min-w-0 gap-4">
        <div className="grid gap-1.5">
          <span aria-hidden="true" className="text-label">
            Votre code
          </span>
          <CasesCode
            id={ID_CODE}
            libelle="Votre code"
            cases={code}
            onChange={(cases) => {
              setCode(cases);
              setDifferents(false);
              setEchec(false);
            }}
            onComplet={() => focaliserCase(ID_CONFIRMATION)}
          />
        </div>
        <div className="grid gap-1.5">
          <span aria-hidden="true" className="text-label">
            Confirmez votre code
          </span>
          <CasesCode
            id={ID_CONFIRMATION}
            libelle="Confirmez votre code"
            cases={confirmation}
            onChange={(cases) => {
              setConfirmation(cases);
              setDifferents(false);
              setEchec(false);
            }}
            erreur={differents}
            decritPar={differents ? `${ID_CONFIRMATION}-erreur` : undefined}
          />
          {differents && (
            <p
              id={`${ID_CONFIRMATION}-erreur`}
              role="alert"
              className="flex items-start gap-1.5 text-label text-danger"
            >
              <IconeAlerte className="mt-px size-4" />
              Les deux codes ne sont pas identiques.
            </p>
          )}
        </div>
        <label className="flex min-h-11 items-start gap-2.5 py-2 text-label md:min-h-6">
          <input
            type="checkbox"
            checked={compris}
            onChange={(evenement) => setCompris(evenement.target.checked)}
            className="mt-px size-[18px] shrink-0 accent-primary"
          />
          J&apos;ai compris que ce code ne pourra être ni changé ni récupéré.
        </label>
        <div className="grid gap-1.5">
          <button
            type="submit"
            disabled={raison !== null}
            aria-describedby="creer-raison"
            className={boutonPrincipal}
          >
            {enCours && <IconeRoue />}
            {enCours ? "Création…" : "Créer mon espace"}
          </button>
          <p id="creer-raison" className="text-small text-text-muted">
            {raison}
          </p>
        </div>
      </fieldset>
    </form>
  );
}
