import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { ErreurChargement } from "@/components/erreur-chargement";
import { IconeConstellation, IconePlus } from "@/components/icones";
import { boutonPrincipal, boutonSecondaire } from "@/components/styles";
import { BIBLIOTHEQUE, NOUVEAU_DOCUMENT } from "@/lib/adresses";
import { lireFiltres } from "@/lib/documents/filtres";
import { listerCategories, listerDocuments } from "@/lib/donnees/documents";
import { exigerProfil } from "@/lib/donnees/session";

import { FiltresBibliotheque } from "./filtres";
import { ListeDocuments } from "./liste";
import { Onglets } from "./onglets";

export const metadata: Metadata = { title: "Bibliothèque" };

type Props = PageProps<"/bibliotheque">;

export default function PageBibliotheque({ searchParams }: Props) {
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h1-phone md:text-h1">Bibliothèque</h1>
        <LienAjouter apparence={boutonPrincipal} />
      </div>
      <Suspense
        fallback={
          <>
            <Onglets actif="partages" />
            <SqueletteListe />
          </>
        }
      >
        <Documents searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function LienAjouter({ apparence }: { apparence: string }) {
  return (
    <Link href={NOUVEAU_DOCUMENT} className={apparence}>
      <IconePlus />
      Ajouter un document
    </Link>
  );
}

async function Documents({ searchParams }: Pick<Props, "searchParams">) {
  await exigerProfil();
  const filtres = lireFiltres(await searchParams);
  const [categories, liste] = await Promise.all([
    listerCategories(),
    listerDocuments(filtres),
  ]);
  if (!categories || !liste) {
    return (
      <>
        <Onglets actif="partages" />
        <ErreurChargement quoi="la bibliothèque" />
      </>
    );
  }

  const { total, total_partages, documents } = liste;
  const filtree = filtres.categorie !== null || filtres.lesMiens;
  return (
    <>
      <Onglets actif="partages" compteur={` (${total_partages})`} />
      {total_partages === 0 ? (
        <EtatVide
          titre="La bibliothèque est vide"
          texte="Ajoutez le premier document de l'équipe : une procédure ou un compte rendu."
        >
          <LienAjouter apparence={boutonSecondaire} />
        </EtatVide>
      ) : (
        <FiltresBibliotheque categories={categories} filtres={filtres}>
          <p role="status" className="text-text-muted">
            {total} document{total > 1 ? "s" : ""}
          </p>
          {documents.length > 0 ? (
            <ListeDocuments
              documents={documents}
              total={total}
              filtres={filtres}
            />
          ) : (
            <EtatVide
              titre="Aucun document ne correspond"
              texte={
                filtres.lesMiens
                  ? "Aucun de vos documents ne correspond à ces filtres."
                  : "Cette catégorie ne contient aucun document."
              }
            >
              {filtree && (
                <Link href={BIBLIOTHEQUE} className={boutonSecondaire}>
                  Effacer les filtres
                </Link>
              )}
            </EtatVide>
          )}
        </FiltresBibliotheque>
      )}
    </>
  );
}

function EtatVide({
  titre,
  texte,
  children,
}: {
  titre: string;
  texte: string;
  children: ReactNode;
}) {
  return (
    <div className="grid justify-items-center gap-2.5 rounded-lg border border-border bg-surface px-6 py-10 text-center shadow-flat">
      <IconeConstellation className="size-12 text-primary" />
      <h2 className="text-h2">{titre}</h2>
      <p className="max-w-[440px] text-text-muted">{texte}</p>
      {children}
    </div>
  );
}

function SqueletteListe() {
  return (
    <div role="status" className="grid gap-3">
      <span className="sr-only">Chargement…</span>
      {Array.from({ length: 6 }, (_, ligne) => (
        <div
          key={ligne}
          className="h-[74px] animate-skeleton rounded-lg bg-skeleton"
        />
      ))}
    </div>
  );
}
