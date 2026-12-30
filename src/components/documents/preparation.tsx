"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import { relancer, type ReponseRelance } from "@/app/(application)/documents/actions";
import { useEspaceStable } from "@/components/espace/contexte-espace";
import { IconeAlerte, IconeInfo, IconeReessayer, IconeRoue } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { adresseConnexion } from "@/lib/adresses";
import {
  SUIVIS_MAX,
  type ReponseStatuts,
  type Statut,
} from "@/lib/documents/statut";
import type { DocumentComplet, ResumeDocument } from "@/lib/donnees/documents";
import { ouvrirPage } from "@/lib/ouvrir-page";

import { InfosDocument } from "./elements";

/** L'écran redemande le statut toutes les 3 secondes, seulement pendant une préparation. */
const RYTHME = 3_000;

const RAISONS: Record<NonNullable<Statut["raison"]>, string> = {
  ia_indisponible:
    "Ce document n'a pas pu être préparé : l'IA ne répond pas pour le moment. Il reste lisible.",
  trop_de_demandes:
    "Ce document n'a pas pu être préparé : l'IA reçoit trop de demandes. Réessayez dans quelques minutes. Il reste lisible.",
  limite:
    "La limite de préparations est atteinte pour aujourd'hui. Ce document est enregistré et lisible, mais l'IA ne peut pas encore l'utiliser. Réessayez demain.",
  espace_verrouille:
    "Ce document n'a pas pu être préparé : votre espace personnel s'est verrouillé pendant la préparation.",
  interrompue:
    "Ce document n'a pas pu être préparé : la préparation s'est arrêtée. Il reste lisible.",
};
const ECHECS: Partial<Record<ReponseRelance, string>> = {
  verrouille: "Votre espace personnel est verrouillé. Ouvrez-le, puis réessayez.",
  introuvable: "Ce contenu n'existe pas ou ne vous est pas accessible.",
  panne: "Impossible de relancer la préparation. Vérifiez votre connexion puis réessayez.",
};
const EN_PREPARATION: Statut = { statut: "en_preparation", raison: null };

export async function demanderStatuts(ids: string[], signal: AbortSignal): Promise<ReponseStatuts> {
  try {
    const reponse = await fetch("/api/documents/statuts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
      signal,
    });
    return reponse.ok ? await reponse.json() : { etat: "panne" };
  } catch {
    return { etat: "panne" };
  }
}

/**
 * Les mêmes documents, avec leur statut à jour. Le suivi s'arrête dès que plus rien
 * n'est en préparation, ou que la session est finie.
 */
export function useStatuts<D extends { id: string; statut?: Statut }>(documents: D[]) {
  const [recus, setRecus] = useState<Record<string, Statut | null>>({});
  // Une nouvelle liste du serveur est plus récente que ce qui a été suivi.
  const [depart, setDepart] = useState(documents);
  if (depart !== documents) {
    setDepart(documents);
    setRecus({});
  }
  const suivis = useMemo(
    () =>
      documents.map((document) =>
        document.id in recus
          ? { ...document, statut: recus[document.id] ?? undefined }
          : document,
      ),
    [documents, recus],
  );
  const attendus = suivis
    .filter(({ statut }) => statut?.statut === "en_preparation")
    .slice(0, SUIVIS_MAX)
    .map(({ id }) => id)
    .join(" ");

  useEffect(() => {
    if (!attendus) return;
    const abandon = new AbortController();
    let suite: ReturnType<typeof setTimeout>;
    const suivre = async () => {
      const ids = attendus.split(" ");
      const reponse = await demanderStatuts(ids, abandon.signal);
      if (abandon.signal.aborted || reponse.etat === "session_expiree") return;
      if (reponse.etat === "lus") {
        // Absent de la réponse : supprimé, ou devenu invisible. Il n'est plus suivi.
        const absents = Object.fromEntries(ids.map((id) => [id, null]));
        setRecus((avant) => ({ ...avant, ...absents, ...reponse.statuts }));
      }
      suite = setTimeout(suivre, RYTHME);
    };
    suite = setTimeout(suivre, RYTHME);
    return () => {
      clearTimeout(suite);
      abandon.abort();
    };
    // `documents` : une réponse partie avant une nouvelle liste ne la remplace pas.
  }, [attendus, documents]);

  /** La préparation vient d'être relancée, ou refusée avec une nouvelle raison. */
  const relance = (id: string, statut: Statut) =>
    setRecus((avant) => ({ ...avant, [id]: statut }));
  return { suivis, relance };
}

type Suivi = Pick<ResumeDocument, "id" | "titre" | "modifiable" | "statut">;

/**
 * Pourquoi l'IA ne peut pas utiliser ce document. En rouge pour une panne, neutre s'il n'a
 * jamais été préparé. « Réessayer », pour qui peut modifier le document.
 */
export function MessagePreparation({
  document: { id, titre, modifiable, statut },
  onRelance,
}: {
  document: Suivi;
  onRelance: (id: string, statut: Statut) => void;
}) {
  const { relire } = useEspaceStable();
  const jamais = statut?.statut === "a_preparer";
  const [echec, setEchec] = useState<string>();
  const [enCours, demarrer] = useTransition();

  const reessayer = () => {
    if (enCours) return;
    setEchec(undefined);
    demarrer(async () => {
      const reponse = await relancer(id).catch(() => "panne" as const);
      switch (reponse) {
        case "session_expiree": {
          const { pathname, search } = window.location;
          return ouvrirPage(
            adresseConnexion({ message: "session-expiree", retour: pathname + search }),
          );
        }
        case "commencee":
        case "deja":
          return onRelance(id, EN_PREPARATION);
        case "limite":
          return onRelance(id, { statut: "erreur", raison: "limite" });
        case "verrouille":
          // L'écran se masque alors, et demande le code.
          void relire();
      }
      setEchec(ECHECS[reponse]);
    });
  };

  return (
    <div
      className={`grid justify-items-start gap-3 rounded-md border px-3.5 py-3 ${
        jamais
          ? "border-border bg-surface-sunken text-text"
          : "border-danger-border bg-danger-soft text-danger"
      }`}
    >
      <p className="flex items-start gap-2.5">
        {jamais ? (
          <IconeInfo className="mt-0.5 size-[18px] text-text-muted" />
        ) : (
          <IconeAlerte className="mt-0.5 size-[18px]" />
        )}
        <span className="min-w-0 flex-1">
          {jamais
            ? "Ce document n'a pas encore été préparé."
            : RAISONS[statut?.raison ?? "interrompue"]}
        </span>
      </p>
      {modifiable && (
        // Jamais désactivé : il perdrait le focus.
        <button
          type="button"
          onClick={reessayer}
          aria-disabled={enCours}
          className={boutonSecondaire}
        >
          {enCours ? <IconeRoue /> : <IconeReessayer />}
          Réessayer
          <span className="sr-only"> la préparation de {titre}</span>
        </button>
      )}
      {echec && <p role="alert">{echec}</p>}
    </div>
  );
}

/** Sur la page du document et dans le volet : les informations, et la préparation suivie. */
export function InfosSuivies({
  document,
  onRelance,
}: {
  /** Dans le volet : la liste derrière reprend aussi le suivi. */
  onRelance?: (id: string, statut: Statut) => void;
  document: ResumeDocument & Partial<Pick<DocumentComplet, "modifie_par" | "texte">>;
}) {
  const liste = useMemo(() => [document], [document]);
  const {
    suivis: [suivi],
    relance,
  } = useStatuts(liste);
  const zone = useRef<HTMLDivElement>(null);
  const statut = suivi.statut?.statut;

  return (
    <>
      <InfosDocument document={suivi} />
      {/* Toujours présente : les lecteurs d'écran n'annoncent que ses changements. */}
      <div ref={zone} role="status" tabIndex={-1} className="grid empty:hidden">
        {statut === "en_preparation" && (
          <p className="rounded-md border border-border bg-surface-sunken px-3.5 py-3 text-processing">
            Préparation en cours… L&apos;IA pourra bientôt utiliser ce document. Vous
            pouvez déjà le lire.
          </p>
        )}
        {(statut === "erreur" || statut === "a_preparer") && (
          <MessagePreparation
            document={suivi}
            onRelance={(id, nouveau) => {
              // « Réessayer » disparaît : le clavier reste au même endroit.
              zone.current?.focus({ preventScroll: true });
              relance(id, nouveau);
              onRelance?.(id, nouveau);
            }}
          />
        )}
      </div>
    </>
  );
}
