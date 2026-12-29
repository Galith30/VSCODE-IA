"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { Squelette } from "@/components/squelette";
import { AJOUT } from "@/lib/adresses";
import { lireVisibilite, type Visibilite } from "@/lib/documents/saisie";
import type { Categorie } from "@/lib/donnees/documents";

import { FormulaireDocument } from "../formulaire-document";

type Props = {
  categories: Categorie[];
  /** Celle de l'adresse, lue par le serveur. */
  visibilite: Visibilite | null;
};

/**
 * L'ajout. À une nouvelle visite, Next.js montre d'abord le formulaire de la visite
 * d'avant, le temps que le serveur réponde. Venant de l'espace, « Partagé » pourrait
 * y être coché : rien n'est montré tant qu'il ne correspond pas à l'adresse.
 */
export function FormulaireAjout({ categories, visibilite }: Props) {
  const chemin = usePathname();
  const demandees = useSearchParams().getAll("visibilite");
  const demandee = lireVisibilite(
    demandees.length === 1 ? demandees[0] : undefined,
  );
  // Page quittée, gardée en mémoire : l'adresse est celle d'une autre page.
  if (chemin === AJOUT && demandee !== visibilite) return <Squelette lignes={4} />;
  return (
    <FormulaireDocument
      categories={categories}
      visibiliteDemandee={visibilite}
    />
  );
}
