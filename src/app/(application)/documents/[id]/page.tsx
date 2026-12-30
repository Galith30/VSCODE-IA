import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ActionsDocument } from "@/components/documents/actions-document";
import { ContenuDocument } from "@/components/documents/elements";
import { InfosSuivies } from "@/components/documents/preparation";
import { ErreurChargement } from "@/components/erreur-chargement";
import {
  AttendreOuverture,
  GardePersonnel,
} from "@/components/espace/garde-personnel";
import { lien } from "@/components/styles";
import { BIBLIOTHEQUE, ESPACE } from "@/lib/adresses";
import { adresseBibliotheque } from "@/lib/documents/filtres";
import { lireDocument } from "@/lib/donnees/documents";
import { exigerProfil, lireProfil } from "@/lib/donnees/session";

type Props = PageProps<"/documents/[id]">;

/**
 * Jamais le titre d'un dossier personnel : l'onglet et l'historique du navigateur le
 * montreraient encore une fois l'espace verrouillé.
 */
const DOSSIER = "Dossier client";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if ((await lireProfil()).etat !== "connecte") return { title: "Document" };
  const lecture = await lireDocument(id);
  switch (lecture.etat) {
    case "panne":
      return { title: "Document" };
    case "introuvable":
      return { title: "Page introuvable" };
    case "verrouille":
      return { title: DOSSIER };
    case "lu":
      return {
        title:
          lecture.document.visibilite === "personnel"
            ? DOSSIER
            : lecture.document.titre,
      };
  }
}

export default function PageDocument({ params }: Props) {
  return (
    <Suspense fallback={<SqueletteDocument />}>
      <Document params={params} />
    </Suspense>
  );
}

async function Document({ params }: Pick<Props, "params">) {
  await exigerProfil();
  const lecture = await lireDocument((await params).id);
  if (lecture.etat === "introuvable") notFound();
  if (lecture.etat === "panne") return <ErreurChargement quoi="ce document" />;

  if (lecture.etat === "verrouille") {
    return (
      <GardePersonnel>
        <AttendreOuverture />
      </GardePersonnel>
    );
  }

  const { document } = lecture;
  const personnel = document.visibilite === "personnel";
  const page = (
    <article className="grid gap-5">
      <nav aria-label="Fil d'Ariane">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li>
            <Link href={personnel ? ESPACE : BIBLIOTHEQUE} className={lien}>
              {personnel ? "Mon espace personnel" : "Bibliothèque"}
            </Link>
          </li>
          <li className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true">›</span>
            {personnel ? (
              document.categorie.nom
            ) : (
              <Link
                href={adresseBibliotheque({ categorie: document.categorie.id })}
                className={`${lien} wrap-anywhere`}
              >
                {document.categorie.nom}
              </Link>
            )}
          </li>
        </ol>
      </nav>
      <div className="grid gap-2.5">
        <h1 className="text-h1-phone wrap-anywhere md:text-h1">
          {document.titre}
        </h1>
        <InfosSuivies
          document={{
            ...document,
            // Le texte est déjà dans la page : inutile de l'envoyer deux fois.
            texte: undefined,
          }}
        />
      </div>
      <ActionsDocument document={document} surSaPage />
      <div className="rounded-lg border border-border bg-surface p-4 shadow-flat md:p-6">
        <ContenuDocument document={document} />
      </div>
    </article>
  );
  return personnel ? <GardePersonnel>{page}</GardePersonnel> : page;
}

function SqueletteDocument() {
  return (
    <div role="status" className="grid gap-3">
      <span className="sr-only">Chargement…</span>
      <div className="mb-3 h-8 w-2/3 animate-skeleton rounded-sm bg-skeleton" />
      {Array.from({ length: 8 }, (_, ligne) => (
        <div
          key={ligne}
          className="h-4 max-w-[760px] animate-skeleton rounded-sm bg-skeleton"
        />
      ))}
    </div>
  );
}
