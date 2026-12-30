"use client";

import { useRouter } from "next/navigation";
import {
  useOptimistic,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { styleCase } from "@/components/champ";
import { ChampRecherche } from "@/components/documents/champ-recherche";
import { IconeFiltre } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { ADMINISTRATION, BIBLIOTHEQUE } from "@/lib/adresses";
import { PAS, adresseBibliotheque, type Filtres } from "@/lib/documents/filtres";
import { NOMS_STATUTS, STATUTS, type Statut } from "@/lib/documents/statut";
import type { Categorie } from "@/lib/donnees/documents";

type Props = {
  categories: Categorie[];
  filtres: Filtres;
  /** L'adresse de la page : la bibliothèque ou l'administration. */
  page: string;
  children: ReactNode;
};

/** La recherche et les filtres changent l'adresse de la page ; la liste suit. */
export function FiltresBibliotheque({ categories, filtres, page, children }: Props) {
  const { replace } = useRouter();
  const [enCours, demarrer] = useTransition();
  // Le choix s'affiche tout de suite, avant la réponse du serveur.
  const [choix, setChoix] = useOptimistic(filtres);
  const [deplie, setDeplie] = useState(false);
  const actifs =
    Number(choix.categorie !== null) + Number(choix.lesMiens) + Number(!!choix.statut);

  const filtrer = (changement: Partial<Filtres>) =>
    demarrer(() => {
      const suivant = { ...choix, ...changement, nombre: PAS };
      setChoix(suivant);
      replace(adresseBibliotheque(suivant, page), { scroll: false });
    });

  return (
    <div className="grid gap-4">
      <ChampRecherche
        libelle="Rechercher dans les documents partagés"
        valeur={choix.recherche}
        enCours={enCours}
        parLeSens={page === BIBLIOTHEQUE}
        onChercher={(recherche) => filtrer({ recherche })}
      />
      <button
        type="button"
        aria-expanded={deplie}
        aria-controls="filtres"
        onClick={() => setDeplie(!deplie)}
        className={`${boutonSecondaire} justify-self-start md:hidden`}
      >
        <IconeFiltre />
        Filtres{actifs > 0 && ` (${actifs})`}
      </button>
      <div
        id="filtres"
        role="group"
        aria-label="Filtres"
        className={`${deplie ? "" : "max-md:hidden"} flex flex-wrap items-center gap-x-5 gap-y-2`}
      >
        <label className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 text-label max-md:w-full">
          Catégorie
          <select
            value={choix.categorie ?? ""}
            onChange={(evenement) =>
              filtrer({ categorie: evenement.target.value || null })
            }
            className={`${styleCase} min-h-11 px-3 text-body md:min-h-10 md:w-56`}
          >
            <option value="">Toutes les catégories</option>
            {categories.map(({ id, nom }) => (
              <option key={id} value={id}>
                {nom}
              </option>
            ))}
          </select>
        </label>
        {page === ADMINISTRATION && (
          <label className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 text-label max-md:w-full">
            Préparation pour l&apos;IA
            <select
              value={choix.statut ?? ""}
              onChange={(evenement) =>
                filtrer({ statut: (evenement.target.value || null) as Statut["statut"] | null })
              }
              className={`${styleCase} min-h-11 px-3 text-body md:min-h-10 md:w-48`}
            >
              <option value="">Tous les statuts</option>
              {STATUTS.map((statut) => (
                <option key={statut} value={statut}>
                  {NOMS_STATUTS[statut]}
                </option>
              ))}
            </select>
          </label>
        )}
        {page === BIBLIOTHEQUE && (
          <label className="flex min-h-11 items-center gap-2.5 text-label md:min-h-10">
            <input
              type="checkbox"
              checked={choix.lesMiens}
              onChange={(evenement) =>
                filtrer({ lesMiens: evenement.target.checked })
              }
              className="size-[18px] shrink-0 accent-primary"
            />
            Mes documents seulement
          </label>
        )}
      </div>
      <div
        aria-busy={enCours}
        className={`grid gap-4 ${enCours ? "opacity-60" : ""}`}
      >
        {children}
      </div>
    </div>
  );
}
