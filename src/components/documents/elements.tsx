import Link from "next/link";
import type { ReactNode } from "react";

import { IconeCadenas, IconeGlobe } from "@/components/icones";
import { lien } from "@/components/styles";
import { NOMS_FORMATS } from "@/lib/documents/fichiers";
import { NOMS_STATUTS, type Statut } from "@/lib/documents/statut";
import type {
  DocumentComplet,
  Extrait,
  ResumeDocument,
} from "@/lib/donnees/documents";

const badge =
  "inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-1 text-small leading-none";

/**
 * La seule marque de confidentialité : toujours une icône, une couleur et un mot.
 * Sans fond ni bord : on ne clique pas dessus.
 */
export function BadgeVisibilite({ visibilite }: Pick<ResumeDocument, "visibilite">) {
  switch (visibilite) {
    case "partage":
      return (
        <span className="inline-flex items-center gap-1 text-small text-shared">
          <IconeGlobe className="size-3.5" />
          Partagé
        </span>
      );
    case "personnel":
      return (
        <span className="inline-flex items-center gap-1 text-small text-personal">
          <IconeCadenas className="size-3.5" />
          Personnel
        </span>
      );
  }
}

const APPARENCES: Record<Statut["statut"], { texte: string; pastille: string }> = {
  // Un cercle vide : rien n'a commencé, et rien n'est cassé.
  a_preparer: { texte: "text-text-muted", pastille: "border border-border-strong" },
  en_preparation: { texte: "text-processing", pastille: "bg-processing-dot" },
  pret: { texte: "text-success", pastille: "bg-success-dot" },
  erreur: { texte: "text-danger", pastille: "bg-danger-dot" },
};

/** Où en est la préparation pour l'IA : une pastille et toujours un mot. */
function PastilleStatut({ statut }: Pick<Statut, "statut">) {
  const { texte, pastille } = APPARENCES[statut];
  return (
    <span className={`inline-flex items-center gap-1.5 text-small ${texte}`}>
      <span aria-hidden="true" className={`size-2 rounded-full ${pastille}`} />
      <span className="sr-only">Préparation pour l&apos;IA : </span>
      {NOMS_STATUTS[statut]}
    </span>
  );
}

function Etiquette({ children }: { children: ReactNode }) {
  return (
    <span className={`${badge} border-border bg-surface text-text-muted`}>
      <span className="min-w-0 leading-tight wrap-anywhere">{children}</span>
    </span>
  );
}

/** Visibilité, format, catégorie, auteur et dates : dans la liste, le volet et la page. */
export function InfosDocument({
  document: {
    visibilite,
    statut,
    format,
    categorie,
    auteur,
    quand,
    modifie_le,
    modifie_par,
  },
  filtre,
}: {
  document: ResumeDocument & Partial<Pick<DocumentComplet, "modifie_par">>;
  /** Dans la liste, l'adresse qui ne montre que cette catégorie. */
  filtre?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <BadgeVisibilite visibilite={visibilite} />
      {statut && <PastilleStatut statut={statut.statut} />}
      <span className="text-small text-text-muted">
        <span className="sr-only">Format : </span>
        {NOMS_FORMATS[format]}
      </span>
      {filtre ? (
        <Link href={filtre} className={`${lien} text-small wrap-anywhere`}>
          <span className="sr-only">Voir seulement : </span>
          {categorie.nom}
        </Link>
      ) : (
        <Etiquette>{categorie.nom}</Etiquette>
      )}
      <span className="text-small text-text-muted wrap-anywhere">
        {auteur} · {quand}
      </span>
      {modifie_le && (
        <span className="text-small text-text-muted wrap-anywhere">
          Modifié {modifie_par && `par ${modifie_par} `}le {modifie_le}
        </span>
      )}
    </div>
  );
}

/** Un texte, avec les mots cherchés surlignés. */
export function TexteSurligne({ extrait }: { extrait: Extrait }) {
  return extrait.map(({ texte, trouve }, rang) =>
    trouve ? (
      <mark key={rang} className="rounded-sm bg-highlight px-0.5 text-text">
        {texte}
      </mark>
    ) : (
      texte
    ),
  );
}

/** Après une recherche : les mots-clés trouvés, et le passage du texte. */
export function ExtraitDocument({
  document: { mots_cles_trouves, extrait },
}: {
  document: ResumeDocument;
}) {
  return (
    <>
      {!!mots_cles_trouves?.length && (
        <p className="text-small wrap-anywhere text-text-muted">
          Mots-clés : <TexteSurligne extrait={mots_cles_trouves} />
        </p>
      )}
      {!!extrait?.length && (
        <p className="border-l-[3px] border-ai-border pl-2.5 text-label font-normal wrap-anywhere text-text-muted">
          <TexteSurligne extrait={extrait} />
        </p>
      )}
    </>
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
