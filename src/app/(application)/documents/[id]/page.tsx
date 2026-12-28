import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ActionsDocument } from "@/components/documents/actions-document";
import { ContenuDocument, InfosDocument } from "@/components/documents/elements";
import { ErreurChargement } from "@/components/erreur-chargement";
import { lien } from "@/components/styles";
import { BIBLIOTHEQUE } from "@/lib/adresses";
import { adresseBibliotheque } from "@/lib/documents/filtres";
import { lireDocument } from "@/lib/donnees/documents";
import { exigerProfil, lireProfil } from "@/lib/donnees/session";

import { TelechargerPdf } from "./telecharger-pdf";

type Props = PageProps<"/documents/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if ((await lireProfil()).etat !== "connecte") return { title: "Document" };
  const lecture = await lireDocument(id);
  if (lecture.etat === "panne") return { title: "Document" };
  return {
    title: lecture.etat === "lu" ? lecture.document.titre : "Page introuvable",
  };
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

  const { document } = lecture;
  return (
    <article className="grid gap-5">
      <nav aria-label="Fil d'Ariane">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li>
            <Link href={BIBLIOTHEQUE} className={lien}>
              Bibliothèque
            </Link>
          </li>
          <li className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true">›</span>
            <Link
              href={adresseBibliotheque({ categorie: document.categorie.id })}
              className={`${lien} wrap-anywhere`}
            >
              {document.categorie.nom}
            </Link>
          </li>
        </ol>
      </nav>
      <div className="grid gap-2.5">
        <h1 className="text-h1-phone wrap-anywhere md:text-h1">
          {document.titre}
        </h1>
        <InfosDocument document={document} />
      </div>
      {(document.format === "pdf" || document.modifiable) && (
        <div className="flex flex-wrap items-start gap-2">
          {document.format === "pdf" && <TelechargerPdf id={document.id} />}
          {document.modifiable && (
            <ActionsDocument id={document.id} titre={document.titre} surSaPage />
          )}
        </div>
      )}
      <div className="rounded-lg border border-border bg-surface p-4 shadow-flat md:p-6">
        <ContenuDocument document={document} />
      </div>
    </article>
  );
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
