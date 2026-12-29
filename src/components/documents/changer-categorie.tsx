"use client";

import { useId, useState } from "react";

import { reclasser } from "@/app/(application)/admin/actions";
import { CadreChamp, styleCase } from "@/components/champ";
import { Fenetre } from "@/components/fenetre";
import { useFenetreAction } from "@/components/fenetre-action";
import { IconeCategorie, IconeRoue } from "@/components/icones";
import { boutonPrincipal, boutonSecondaire } from "@/components/styles";
import type { Categorie, ResumeDocument } from "@/lib/donnees/documents";

type Props = {
  document: Pick<ResumeDocument, "id" | "titre" | "categorie">;
  categories: Categorie[];
};

/** Ranger un document partagé ailleurs, sans ouvrir toute la page « Modifier ». */
export function ChangerCategorie({ document, categories }: Props) {
  const { id, titre, categorie } = document;
  const champ = useId();
  const [choix, setChoix] = useState(categorie.id);
  const { ouverte, erreur, setErreur, enCours, ouvrir, fermer, lancer } =
    useFenetreAction("Catégorie modifiée.");

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setChoix(categorie.id);
          ouvrir();
        }}
        className={`${boutonSecondaire} max-md:min-w-full`}
      >
        <IconeCategorie />
        Changer de catégorie
        <span className="sr-only"> {titre}</span>
      </button>
      {ouverte && (
        <Fenetre
          id="changer-categorie"
          titre="Changer de catégorie"
          description={<p className="wrap-anywhere">{titre}</p>}
          onFermer={fermer}
        >
          <form
            className="grid gap-4"
            onSubmit={(evenement) => {
              evenement.preventDefault();
              if (choix === categorie.id) return fermer();
              lancer(() => reclasser(id, choix));
            }}
          >
            <CadreChamp id={champ} libelle="Catégorie" erreur={erreur}>
              <select
                id={champ}
                value={choix}
                onChange={(evenement) => {
                  setChoix(evenement.target.value);
                  setErreur(undefined);
                }}
                aria-invalid={erreur ? true : undefined}
                aria-describedby={erreur && `${champ}-erreur`}
                className={`${styleCase} min-h-11 px-3 text-body md:min-h-10`}
              >
                {categories.map(({ id, nom }) => (
                  <option key={id} value={id}>
                    {nom}
                  </option>
                ))}
              </select>
            </CadreChamp>
            <BoutonsFenetre enCours={enCours} onAnnuler={fermer} />
          </form>
        </Fenetre>
      )}
    </>
  );
}

/** « Enregistrer » et « Annuler ». */
export function BoutonsFenetre({
  enCours,
  onAnnuler,
}: {
  enCours: boolean;
  onAnnuler: () => void;
}) {
  return (
    <div className="grid gap-2 md:flex md:justify-end">
      {/* Jamais désactivé : il perdrait le focus. */}
      <button type="submit" aria-disabled={enCours} className={boutonPrincipal}>
        {enCours && <IconeRoue />}
        {enCours ? "Enregistrement…" : "Enregistrer"}
      </button>
      <button type="button" onClick={onAnnuler} className={boutonSecondaire}>
        Annuler
      </button>
    </div>
  );
}
