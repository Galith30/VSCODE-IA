import { Suspense } from "react";

import { ErreurChargement } from "@/components/erreur-chargement";
import { Squelette, SqueletteListe } from "@/components/squelette";
import { CATEGORIES } from "@/lib/adresses";
import { compterParCategorie } from "@/lib/donnees/categories";
import { exigerAdministrateur } from "@/lib/donnees/session";

import { EnteteAdministration, titreAdministration } from "../entete";

import { ListeCategories } from "./liste";

export const generateMetadata = () => titreAdministration("Catégories");

export default function PageCategories() {
  return (
    <Suspense fallback={<Squelette lignes={2} />}>
      <Administration />
    </Suspense>
  );
}

async function Administration() {
  await exigerAdministrateur();
  return (
    <div className="grid gap-5">
      <EnteteAdministration actif={CATEGORIES} />
      <Suspense fallback={<SqueletteListe />}>
        <Categories />
      </Suspense>
    </div>
  );
}

async function Categories() {
  const categories = await compterParCategorie();
  if (!categories) return <ErreurChargement quoi="les catégories" />;
  return <ListeCategories categories={categories} />;
}
