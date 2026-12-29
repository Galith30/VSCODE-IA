"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { Champ } from "@/components/champ";
import { BoutonsFenetre } from "@/components/documents/changer-categorie";
import { Fenetre } from "@/components/fenetre";
import { useFenetreAction } from "@/components/fenetre-action";
import { FenetreConfirmation } from "@/components/fenetre-confirmation";
import {
  IconeModifier,
  IconePlus,
  IconeRoue,
  IconeSupprimer,
} from "@/components/icones";
import {
  boutonDanger,
  boutonPrincipal,
  boutonSecondaire,
  boutonSupprimer,
  lien,
} from "@/components/styles";
import { ADMINISTRATION } from "@/lib/adresses";
import {
  LONGUEUR_MAX_CATEGORIE,
  validerNomCategorie,
} from "@/lib/documents/categorie";
import { adresseBibliotheque } from "@/lib/documents/filtres";
import type { CategorieComptee } from "@/lib/donnees/categories";

import { nommerCategorie, retirerCategorie } from "../actions";

/** « Dossiers clients » est la seule sans nombre : elle est réservée (INV-12). */
export function ListeCategories({ categories }: { categories: CategorieComptee[] }) {
  const modifiables = categories.filter(({ nombre }) => nombre !== null).length;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-text-muted">
          {modifiables === 0
            ? "Aucune catégorie. Créez-en une pour classer les documents."
            : `${modifiables} catégorie${modifiables > 1 ? "s" : ""}`}
        </p>
        <NommerCategorie />
      </div>
      <ul className="grid gap-3">
        {categories.map((categorie) => (
          <li
            key={categorie.id}
            className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-flat md:flex-row md:items-center"
          >
            <div className="grid min-w-0 flex-1 gap-0.5">
              <h2 className="text-h3 wrap-anywhere">{categorie.nom}</h2>
              <Nombre categorie={categorie} />
            </div>
            {categorie.nombre !== null && (
              <div className="flex flex-wrap gap-2 max-md:*:flex-1">
                <NommerCategorie categorie={categorie} />
                <SupprimerCategorie {...categorie} nombre={categorie.nombre} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

const compter = (nombre: number) => `${nombre} document${nombre > 1 ? "s" : ""}`;

function Nombre({ categorie: { id, nombre } }: { categorie: CategorieComptee }) {
  if (nombre === null) {
    return (
      <p className="text-small text-text-muted">
        Réservée aux documents personnels
      </p>
    );
  }
  if (nombre === 0) {
    return <p className="text-small text-text-muted">{compter(nombre)}</p>;
  }
  return (
    <p>
      <Link
        href={adresseBibliotheque({ categorie: id }, ADMINISTRATION)}
        className={`${lien} text-small`}
      >
        {compter(nombre)}
      </Link>
    </p>
  );
}

/** Sans `categorie`, en crée une nouvelle. */
function NommerCategorie({ categorie }: { categorie?: CategorieComptee }) {
  const champ = useId();
  const [nom, setNom] = useState("");
  const { ouverte, erreur, setErreur, enCours, ouvrir, fermer, lancer } =
    useFenetreAction(categorie ? "Catégorie renommée." : "Catégorie ajoutée.");

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setNom(categorie?.nom ?? "");
          ouvrir();
        }}
        className={categorie ? boutonSecondaire : boutonPrincipal}
      >
        {categorie ? <IconeModifier /> : <IconePlus />}
        {categorie ? "Renommer" : "Nouvelle catégorie"}
        {categorie && <span className="sr-only"> {categorie.nom}</span>}
      </button>
      {ouverte && (
        <Fenetre
          id="nommer-categorie"
          titre={
            categorie ? `Renommer « ${categorie.nom} »` : "Nouvelle catégorie"
          }
          onFermer={fermer}
        >
          <form
            noValidate
            className="grid gap-4"
            onSubmit={(evenement) => {
              evenement.preventDefault();
              const lu = validerNomCategorie(nom);
              if (lu.erreur !== undefined) return setErreur(lu.erreur);
              if (lu.nom === categorie?.nom) return fermer();
              lancer(() => nommerCategorie(categorie?.id ?? null, nom));
            }}
          >
            <Champ
              id={champ}
              name="nom"
              libelle="Nom de la catégorie"
              autoComplete="off"
              value={nom}
              onValeur={(valeur) => {
                setNom(valeur);
                setErreur(undefined);
              }}
              erreur={erreur}
              aide={`${LONGUEUR_MAX_CATEGORIE} caractères au maximum.`}
            />
            <BoutonsFenetre enCours={enCours} onAnnuler={fermer} />
          </form>
        </Fenetre>
      )}
    </>
  );
}

function SupprimerCategorie({ id, nom, nombre }: CategorieComptee & { nombre: number }) {
  const { ouverte, erreur, enCours, ouvrir, fermer, lancer } = useFenetreAction(
    "Catégorie supprimée.",
  );
  return (
    <>
      <button type="button" onClick={ouvrir} className={boutonSupprimer}>
        <IconeSupprimer />
        Supprimer
        <span className="sr-only"> {nom}</span>
      </button>
      {ouverte && nombre > 0 && (
        <FenetreConfirmation
          id="supprimer-categorie"
          titre={`« ${nom} » contient des documents`}
          description={
            nombre > 1
              ? `Déplacez d'abord les ${nombre} documents de cette catégorie.`
              : "Déplacez d'abord le document de cette catégorie."
          }
          action={
            <Link
              href={adresseBibliotheque({ categorie: id }, ADMINISTRATION)}
              className={boutonPrincipal}
            >
              {nombre > 1 ? "Voir ces documents" : "Voir ce document"}
            </Link>
          }
          retour="Fermer"
          apparenceRetour={boutonSecondaire}
          onRetour={fermer}
        />
      )}
      {ouverte && nombre === 0 && (
        <FenetreConfirmation
          id="supprimer-categorie"
          titre={`Supprimer « ${nom} » ?`}
          description="Elle ne contient aucun document. Cette action est définitive."
          erreur={erreur}
          action={
            // Jamais désactivé : il perdrait le focus.
            <button
              type="button"
              aria-disabled={enCours}
              onClick={() => lancer(() => retirerCategorie(id))}
              className={boutonDanger}
            >
              {enCours && <IconeRoue />}
              {enCours ? "Suppression…" : "Supprimer"}
            </button>
          }
          retour="Annuler"
          apparenceRetour={boutonSecondaire}
          onRetour={fermer}
        />
      )}
    </>
  );
}
