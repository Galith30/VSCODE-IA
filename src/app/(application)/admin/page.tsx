import { Suspense } from "react";

import { ErreurChargement } from "@/components/erreur-chargement";
import { Squelette, SqueletteListe } from "@/components/squelette";
import { ADMINISTRATION } from "@/lib/adresses";
import { lireFiltres } from "@/lib/documents/filtres";
import {
  listerAPreparer,
  listerCategories,
  listerDocuments,
} from "@/lib/donnees/documents";
import { exigerAdministrateur } from "@/lib/donnees/session";

import { DocumentsPartages } from "../bibliotheque/documents-partages";

import { EnteteAdministration, titreAdministration } from "./entete";
import { PreparerDocuments } from "./preparer-documents";

type Props = PageProps<"/admin">;

export const generateMetadata = () => titreAdministration("Administration");

export default function PageAdministration({ searchParams }: Props) {
  return (
    <Suspense fallback={<Squelette lignes={2} />}>
      <Administration searchParams={searchParams} />
    </Suspense>
  );
}

async function Administration({ searchParams }: Pick<Props, "searchParams">) {
  await exigerAdministrateur();
  return (
    <div className="grid gap-5">
      <EnteteAdministration actif={ADMINISTRATION} />
      <Suspense fallback={<SqueletteListe />}>
        <Documents searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** Tous les documents partagés. Rien sur les dossiers personnels, pas même un nombre. */
async function Documents({ searchParams }: Pick<Props, "searchParams">) {
  const filtres = { ...lireFiltres(await searchParams), lesMiens: false };
  // La recherche reste par mots exacts : ici, on cherche un document précis.
  const [categories, liste, aPreparer] = await Promise.all([
    listerCategories(),
    listerDocuments(filtres),
    listerAPreparer(),
  ]);
  if (!categories || !liste) {
    return <ErreurChargement quoi="les documents partagés" />;
  }
  return (
    <>
      {/* Illisible : le bouton manque, mais la liste marche. */}
      <PreparerDocuments ids={aPreparer ?? []} />
      <DocumentsPartages
        liste={liste}
        categories={categories}
        filtres={filtres}
        page={ADMINISTRATION}
      />
    </>
  );
}
