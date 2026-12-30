import type { Metadata } from "next";
import { Suspense } from "react";

import { ErreurChargement } from "@/components/erreur-chargement";
import { SqueletteListe } from "@/components/squelette";
import { boutonPrincipal } from "@/components/styles";
import { BIBLIOTHEQUE } from "@/lib/adresses";
import { lireFiltres } from "@/lib/documents/filtres";
import { chercherPartages, listerCategories, listerDocuments } from "@/lib/donnees/documents";
import { exigerProfil } from "@/lib/donnees/session";

import { DocumentsPartages, LienAjouter } from "./documents-partages";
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

async function Documents({ searchParams }: Pick<Props, "searchParams">) {
  await exigerProfil();
  const filtres = { ...lireFiltres(await searchParams), statut: null };
  const [categories, liste] = await Promise.all([
    listerCategories(),
    filtres.recherche ? chercherPartages(filtres) : listerDocuments(filtres),
  ]);
  if (!categories || !liste) {
    return (
      <>
        <Onglets actif="partages" />
        <ErreurChargement quoi="la bibliothèque" />
      </>
    );
  }

  return (
    <>
      <Onglets actif="partages" compteur={` (${liste.total_partages})`} />
      <DocumentsPartages
        liste={liste}
        categories={categories}
        filtres={filtres}
        page={BIBLIOTHEQUE}
      />
    </>
  );
}
