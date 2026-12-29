import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ErreurChargement } from "@/components/erreur-chargement";
import {
  AttendreOuverture,
  GardePersonnel,
} from "@/components/espace/garde-personnel";
import { Squelette } from "@/components/squelette";
import { lireDocument, listerCategories } from "@/lib/donnees/documents";
import { exigerProfil } from "@/lib/donnees/session";

import { FormulaireDocument } from "../../formulaire-document";

type Props = PageProps<"/documents/[id]/modifier">;

export const metadata: Metadata = { title: "Modifier un document" };

export default function PageModifierDocument({ params }: Props) {
  return (
    <Suspense fallback={<Squelette lignes={4} />}>
      <Formulaire params={params} />
    </Suspense>
  );
}

async function Formulaire({ params }: Pick<Props, "params">) {
  await exigerProfil();
  const [lecture, categories] = await Promise.all([
    params.then(({ id }) => lireDocument(id)),
    listerCategories(),
  ]);
  // Le document d'une autre personne : la même page que s'il n'existait pas.
  if (
    lecture.etat === "introuvable" ||
    (lecture.etat === "lu" && !lecture.document.modifiable)
  ) {
    notFound();
  }
  if (lecture.etat === "panne" || !categories) {
    return <ErreurChargement quoi="ce document" />;
  }
  return (
    <div className="grid max-w-[760px] gap-5">
      <h1 className="text-h1-phone md:text-h1">Modifier un document</h1>
      {lecture.etat === "verrouille" ? (
        <GardePersonnel>
          <AttendreOuverture />
        </GardePersonnel>
      ) : (
        <FormulaireDocument categories={categories} document={lecture.document} />
      )}
    </div>
  );
}
