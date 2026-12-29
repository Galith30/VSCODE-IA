import type { Metadata } from "next";
import { Suspense } from "react";

import { ErreurChargement } from "@/components/erreur-chargement";
import { Squelette } from "@/components/squelette";
import { lireVisibilite } from "@/lib/documents/saisie";
import { listerCategories } from "@/lib/donnees/documents";
import { exigerProfil } from "@/lib/donnees/session";

import { FormulaireAjout } from "./formulaire-ajout";

export const metadata: Metadata = { title: "Ajouter un document" };

type Props = PageProps<"/documents/nouveau">;

export default function PageNouveauDocument({ searchParams }: Props) {
  return (
    <div className="grid max-w-[760px] gap-5">
      <h1 className="text-h1-phone md:text-h1">Ajouter un document</h1>
      <Suspense fallback={<Squelette lignes={4} />}>
        <Formulaire searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Formulaire({ searchParams }: Pick<Props, "searchParams">) {
  await exigerProfil();
  const [{ visibilite }, categories] = await Promise.all([
    searchParams,
    listerCategories(),
  ]);
  if (!categories) return <ErreurChargement quoi="les catégories" />;
  return (
    <FormulaireAjout
      categories={categories}
      visibilite={lireVisibilite(visibilite)}
    />
  );
}
