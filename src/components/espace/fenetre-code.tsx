"use client";

import { useEffect, useRef, useState } from "react";

import { EncadreErreur } from "@/components/encadre";
import { Fenetre } from "@/components/fenetre";
import {
  IconeAlerte,
  IconeCadenasOuvert,
  IconeReessayer,
  IconeRoue,
} from "@/components/icones";
import { boutonDiscret, boutonPrincipal } from "@/components/styles";
import { CASES_VIDES, codeComplet } from "@/lib/espace/code";
import { formaterRebours } from "@/lib/espace/etat";

import { CasesCode, focaliserCase } from "./cases-code";
import { EchecVerrouillage } from "./coffre";
import { useEspace } from "./contexte-espace";
import { RappelCode, RondCadenas } from "./elements";

const ID = "ouvrir-code";

/** La saisie du code, quand l'espace est verrouillé ou bloqué. */
export function FenetreCode() {
  const { etat, restant, dejaCree, ouvrir, setFenetre } = useEspace();
  const [cases, setCases] = useState(CASES_VIDES);
  const [enCours, setEnCours] = useState(false);
  const [panne, setPanne] = useState(false);
  const [echec, setEchec] = useState({ nombre: 0, essaisRestants: 0 });
  /** Une case a changé depuis le dernier code faux : l'erreur s'efface. */
  const [modifie, setModifie] = useState(false);
  const bouton = useRef<HTMLButtonElement>(null);
  const bloque = etat === "bloque";

  // À l'ouverture, après un code faux et à la fin d'un blocage.
  useEffect(() => {
    if (!bloque) focaliserCase(ID);
  }, [echec.nombre, bloque]);

  useEffect(() => {
    if (panne) bouton.current?.focus();
  }, [panne]);

  const verifier = async (code: string) => {
    if (enCours) return;
    setEnCours(true);
    setPanne(false);
    const reponse = await ouvrir(code);
    setEnCours(false);
    if (reponse.etat === "panne") {
      setPanne(true);
      return;
    }
    // Ouvert, la fenêtre disparaît ; sinon, le code est à retaper.
    setCases(CASES_VIDES);
    setModifie(false);
    if (reponse.etat === "code_faux") {
      setEchec(({ nombre }) => ({
        nombre: nombre + 1,
        essaisRestants: reponse.essais_restants,
      }));
    } else {
      setEchec({ nombre: 0, essaisRestants: 0 });
    }
  };

  const codeFaux =
    echec.nombre > 0 && !modifie && !bloque && !panne && !enCours;

  return (
    <Fenetre
      id={ID}
      titre="Votre espace personnel est verrouillé"
      icone={<RondCadenas />}
      description={
        dejaCree ? (
          <>
            <strong className="text-text">
              Votre espace existe déjà. Son code est celui que vous avez choisi
              la première fois.
            </strong>{" "}
            Saisissez-le pour l&apos;ouvrir.
          </>
        ) : (
          "Saisissez votre code à 6 chiffres pour l'ouvrir."
        )
      }
      libelleFermer="Fermer sans ouvrir"
      onFermer={() => setFenetre(null)}
    >
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(evenement) => {
          evenement.preventDefault();
          const code = codeComplet(cases);
          if (code) void verifier(code);
          else focaliserCase(ID, cases.indexOf(""));
        }}
      >
        <div className="justify-self-center">
          <CasesCode
            key={echec.nombre}
            id={ID}
            libelle="Code à 6 chiffres"
            cases={cases}
            onChange={(suite) => {
              setCases(suite);
              setModifie(true);
            }}
            onComplet={verifier}
            desactive={enCours || panne || bloque}
            erreur={codeFaux}
            decritPar={codeFaux ? `${ID}-erreur` : undefined}
          />
        </div>

        {codeFaux && (
          <p
            key={`erreur-${echec.nombre}`}
            id={`${ID}-erreur`}
            role="alert"
            className="flex items-start gap-1.5 text-label text-danger"
          >
            <IconeAlerte className="mt-px size-4" />
            Code incorrect. Il vous reste {echec.essaisRestants} essai
            {echec.essaisRestants > 1 ? "s" : ""}.
          </p>
        )}
        <EchecVerrouillage />
        {panne && (
          <EncadreErreur>
            <p className="font-semibold">
              Impossible de vérifier votre code. Réessayez.
            </p>
            <p>
              Vérifiez votre connexion. Votre essai a peut-être été compté.
            </p>
          </EncadreErreur>
        )}
        {bloque && <Blocage restant={restant} />}

        <RappelCode>
          Code unique, non modifiable et non récupérable.
        </RappelCode>

        <div className="grid justify-items-center gap-1">
          <button
            ref={bouton}
            type="submit"
            disabled={enCours || bloque}
            className={`${boutonPrincipal} w-full`}
          >
            {enCours ? (
              <IconeRoue />
            ) : panne ? (
              <IconeReessayer />
            ) : (
              <IconeCadenasOuvert />
            )}
            {enCours
              ? "Vérification…"
              : panne
                ? "Réessayer"
                : "Ouvrir mon espace"}
          </button>
          <button
            type="button"
            onClick={() => setFenetre("oublie")}
            className={boutonDiscret}
          >
            Code oublié ?
          </button>
        </div>
      </form>
    </Fenetre>
  );
}

/** L'heure de fin du blocage. */
export function HeureDeblocage({ restant }: { restant: number }) {
  // Calculée une fois : le compte à rebours, lui, avance chaque seconde.
  const [heure] = useState(() =>
    new Date(Date.now() + restant * 1000)
      .toLocaleTimeString("fr-FR", { hour: "numeric", minute: "2-digit" })
      .replace(":", " h "),
  );
  return heure;
}

/** Le compte à rebours du blocage. Il est minuté par la base. */
function Blocage({ restant }: { restant: number }) {
  return (
    <div className="grid justify-items-center gap-1 rounded-md border border-danger-border bg-danger-soft p-2.5 text-danger">
      <p>Trop d&apos;essais. Réessayez dans</p>
      <p role="timer" className="text-[1.75rem] leading-tight font-bold tabular-nums">
        {formaterRebours(restant)}
      </p>
      <p role="alert">
        Votre espace est bloqué jusqu&apos;à <HeureDeblocage restant={restant} />.
      </p>
    </div>
  );
}
