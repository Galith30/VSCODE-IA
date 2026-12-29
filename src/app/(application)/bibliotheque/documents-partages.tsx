import Link from "next/link";

import { EtatVide } from "@/components/documents/etat-vide";
import { IconePlus } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { ADMINISTRATION, BIBLIOTHEQUE, NOUVEAU_DOCUMENT } from "@/lib/adresses";
import type { Filtres } from "@/lib/documents/filtres";
import type { Categorie, listerDocuments } from "@/lib/donnees/documents";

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
  liste: NonNullable<Awaited<ReturnType<typeof listerDocuments>>>;
  categories: Categorie[];
  filtres: Filtres;
  page: typeof BIBLIOTHEQUE | typeof ADMINISTRATION;
};

/** La recherche, les filtres et la liste : dans la bibliothèque et l'administration. */
export function DocumentsPartages({ liste, categories, filtres, page }: Props) {
  const { total, total_partages, documents } = liste;
  const { recherche, categorie, lesMiens } = filtres;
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
      <p role="status" className="text-text-muted wrap-anywhere">
        {total} document{total > 1 ? "s" : ""}
        {recherche && ` pour « ${recherche} »`}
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
            categorie || lesMiens
              ? "Essayez un autre mot, ou effacez les filtres."
              : "Essayez un autre mot, ou moins de mots."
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
              : "Cette catégorie ne contient aucun document."
          }
        >
          {effacer}
        </EtatVide>
      )}
    </FiltresBibliotheque>
  );
}
