"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { ErreurChamp } from "@/components/champ";
import { useEspace } from "@/components/espace/contexte-espace";
import { HeureDeblocage } from "@/components/espace/fenetre-code";
import { IconeCadenas, IconeGlobe } from "@/components/icones";
import { lien } from "@/components/styles";
import { ESPACE } from "@/lib/adresses";
import type { Visibilite } from "@/lib/documents/saisie";

const option =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border-strong px-3.5 font-medium has-disabled:cursor-default has-disabled:border-border has-disabled:text-text-muted md:min-h-10";

type Props = {
  id: string;
  /** `null` : rien n'est encore choisi. */
  visibilite: Visibilite | null;
  onVisibilite: (visibilite: Visibilite) => void;
  erreur?: string;
};

/** « Partagé » ou « Personnel ». Espace verrouillé, « Personnel » demande le code. */
export function ChoixVisibilite({
  id,
  visibilite,
  onVisibilite,
  erreur: recue,
}: Props) {
  const erreur = visibilite ? undefined : recue;
  const personnel = visibilite === "personnel";
  const { etat, restant, fenetre, setFenetre } = useEspace();
  /** « Personnel » a été choisi, et la fenêtre du code est ouverte. */
  const demande = useRef(false);

  // La fenêtre refermée sans ouvrir l'espace, le choix ne change pas.
  useEffect(() => {
    if (!demande.current || fenetre) return;
    demande.current = false;
    if (etat === "ouvert") onVisibilite("personnel");
  }, [etat, fenetre, onVisibilite]);

  const choisirPersonnel = () => {
    if (etat === "ouvert") return onVisibilite("personnel");
    demande.current = true;
    setFenetre("code");
  };

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-label">Visibilité</legend>
      <div className="flex flex-wrap gap-2">
        <label
          className={`${option} has-checked:border-shared has-checked:bg-ai-soft`}
        >
          <input
            id={id}
            type="radio"
            name="visibilite"
            value="partage"
            checked={visibilite === "partage"}
            aria-describedby={erreur && `${id}-erreur`}
            onChange={() => onVisibilite("partage")}
            className="size-4 accent-shared"
          />
          <IconeGlobe className="size-4 text-shared" />
          Partagé avec toute l&apos;équipe
        </label>
        <label
          className={`${option} has-checked:border-personal has-checked:bg-personal-soft`}
        >
          <input
            type="radio"
            name="visibilite"
            value="personnel"
            checked={personnel}
            disabled={etat !== "ouvert" && etat !== "verrouille"}
            aria-describedby={`${id}-aide`}
            onChange={choisirPersonnel}
            className="size-4 accent-personal"
          />
          <IconeCadenas className="size-4 text-personal" />
          Personnel (dossier client)
        </label>
      </div>
      {erreur && (
        <div className="mt-1.5">
          <ErreurChamp id={id}>{erreur}</ErreurChamp>
        </div>
      )}
      <p id={`${id}-aide`} className="mt-1.5 text-small text-text-muted">
        {personnel
          ? "Ce dossier ne sera visible que par vous. Un document personnel ne peut jamais être partagé."
          : visibilite
            ? "Toute l'équipe pourra lire ce document."
            : "Choisissez qui pourra lire ce document."}
        {etat === "bloque" && (
          <>
            {" "}
            Votre espace est bloqué jusqu&apos;à{" "}
            <HeureDeblocage restant={restant} />.
          </>
        )}
        {etat === "panne" &&
          " Votre espace personnel n'a pas pu être chargé : vous pouvez seulement partager."}
      </p>
      {etat === "a_creer" && (
        <p className="text-small text-text-muted">
          Pour ranger un dossier client, il faut d&apos;abord un espace personnel.{" "}
          <Link href={ESPACE} className={lien}>
            Créer mon espace
          </Link>
        </p>
      )}
    </fieldset>
  );
}
