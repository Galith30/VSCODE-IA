import Link from "next/link";

import { EtatVide } from "@/components/documents/etat-vide";
import {
  MessageSecours,
  classement,
  conseil,
} from "@/components/documents/mode-recherche";
import { IconePlus } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { ADMINISTRATION, BIBLIOTHEQUE, NOUVEAU_DOCUMENT } from "@/lib/adresses";
import type { Filtres } from "@/lib/documents/filtres";
import type { Categorie, ModeRecherche, listerDocuments } from "@/lib/donnees/documents";

import { FiltresBibliotheque } from "./filtres";
import { ListeDocuments } from "./liste";

export function LienAjouter({ apparence }: { apparence: string }) {
  return (
    <Link href={NOUVEAU_DOCUMENT} className={apparence}>
      <IconePlus />
      Ajouter un document
    </Link>
  );
}

type Props = {
  liste: NonNullable<Awaited<ReturnType<typeof listerDocuments>>> & {
    /** Seulement après une recherche dans la bibliothèque. */
    mode?: ModeRecherche;
  };
  categories: Categorie[];
  filtres: Filtres;
  page: typeof BIBLIOTHEQUE | typeof ADMINISTRATION;
};

/** La recherche, les filtres et la liste : dans la bibliothèque et l'administration. */
export function DocumentsPartages({ liste, categories, filtres, page }: Props) {
  const { total, total_partages, documents, mode } = liste;
  const { recherche, categorie, lesMiens, statut } = filtres;
  if (total_partages === 0) {
    return (
      <EtatVide
        titre="La bibliothèque est vide"
        texte="Ajoutez le premier document de l'équipe : une procédure ou un compte rendu."
      >
        <LienAjouter apparence={boutonSecondaire} />
      </EtatVide>
    );
  }

  const effacer = (
    <Link href={page} className={boutonSecondaire}>
      Effacer les filtres
    </Link>
  );
  return (
    <FiltresBibliotheque categories={categories} filtres={filtres} page={page}>
      <MessageSecours mode={mode} />
      <p role="status" className="text-text-muted wrap-anywhere">
        {total} document{total > 1 ? "s" : ""}
        {recherche && ` pour « ${recherche} »`}
        {total > 0 && classement(mode)}
      </p>
      {documents.length > 0 ? (
        <ListeDocuments
          documents={documents}
          total={total}
          filtres={filtres}
          page={page}
          categories={page === ADMINISTRATION ? categories : undefined}
        />
      ) : recherche ? (
        <EtatVide
          titre={`Aucun document ne correspond à « ${recherche} »`}
          texte={
            categorie || lesMiens || statut
              ? "Essayez un autre mot, ou effacez les filtres."
              : conseil(mode)
          }
        >
          {effacer}
        </EtatVide>
      ) : (
        <EtatVide
          titre="Aucun document ne correspond"
          texte={
            lesMiens
              ? "Aucun de vos documents ne correspond à ces filtres."
              : statut
                ? "Aucun document partagé n'a ce statut avec ces filtres."
                : "Cette catégorie ne contient aucun document."
          }
        >
          {effacer}
        </EtatVide>
      )}
    </FiltresBibliotheque>
  );
}
