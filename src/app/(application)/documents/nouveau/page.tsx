import type { Metadata } from "next";
import { Suspense } from "react";

import { ErreurChargement } from "@/components/erreur-chargement";
import { Squelette } from "@/components/squelette";
import { listerCategories } from "@/lib/donnees/documents";
import { exigerProfil } from "@/lib/donnees/session";

import { FormulaireDocument } from "../formulaire-document";

export const metadata: Metadata = { title: "Ajouter un document" };

export default function PageNouveauDocument() {
  return (
    <div className="grid max-w-[760px] gap-5">
      <h1 className="text-h1-phone md:text-h1">Ajouter un document</h1>
      <Suspense fallback={<Squelette lignes={4} />}>
        <Formulaire />
      </Suspense>
    </div>
  );
}

async function Formulaire() {
  await exigerProfil();
  const categories = await listerCategories();
  if (!categories) return <ErreurChargement quoi="les catégories" />;
  return <FormulaireDocument categories={categories} />;
}
