import type { ReactNode } from "react";

import { IconeGlobe } from "@/components/icones";
import type { DocumentComplet, ResumeDocument } from "@/lib/donnees/documents";

const badge =
  "inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-1 text-small leading-none";

/** Le seul badge de confidentialité : toujours une icône, une couleur et un mot. */
export function BadgeVisibilite({ visibilite }: Pick<ResumeDocument, "visibilite">) {
  switch (visibilite) {
    case "partage":
      return (
        <span className={`${badge} border-shared-border bg-shared-soft text-shared`}>
          <IconeGlobe className="size-3.5" />
          Partagé
        </span>
      );
  }
}

function Etiquette({ children }: { children: ReactNode }) {
  return (
    <span className={`${badge} border-border bg-surface text-text-muted`}>
      <span className="min-w-0 leading-tight wrap-anywhere">{children}</span>
    </span>
  );
}

/** Badges, auteur et date : la même ligne dans la liste, le volet et la page. */
export function InfosDocument({
  document: { visibilite, categorie, auteur, quand },
}: {
  document: ResumeDocument;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
      <BadgeVisibilite visibilite={visibilite} />
      <Etiquette>{categorie.nom}</Etiquette>
      <span className="text-small text-text-muted wrap-anywhere">
        {auteur} · {quand}
      </span>
    </div>
  );
}

/** Les mots-clés, puis le texte tel qu'il a été collé : jamais interprété. */
export function ContenuDocument({
  document: { mots_cles, texte },
}: {
  document: DocumentComplet;
}) {
  return (
    <div className="grid gap-4">
      {mots_cles.length > 0 && (
        <ul aria-label="Mots-clés" className="flex flex-wrap gap-1.5">
          {mots_cles.map((mot) => (
            <li key={mot} className="flex max-w-full">
              <Etiquette>{mot}</Etiquette>
            </li>
          ))}
        </ul>
      )}
      <p className="max-w-[760px] text-reading wrap-anywhere whitespace-pre-wrap">
        {texte}
      </p>
    </div>
  );
}
