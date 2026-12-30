"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { ContenuDocument } from "@/components/documents/elements";
import { InfosSuivies } from "@/components/documents/preparation";
import { EncadreErreur } from "@/components/encadre";
import { useEspaceStable } from "@/components/espace/contexte-espace";
import {
  IconeDocument,
  IconeFermer,
  IconeReessayer,
} from "@/components/icones";
import { Squelette } from "@/components/squelette";
import { boutonSecondaire } from "@/components/styles";
import { adresseConnexion, adresseDocument } from "@/lib/adresses";
import type { Statut } from "@/lib/documents/statut";
import type {
  LectureDocument,
  ReponseLecture,
  ResumeDocument,
} from "@/lib/donnees/documents";
import { ouvrirPage } from "@/lib/ouvrir-page";

/** Au-delà, le volet propose « Réessayer » plutôt que d'attendre sans fin. */
const DELAI = 15_000;

type Lecture = LectureDocument | { etat: "chargement" };

async function lire(id: string, signal: AbortSignal): Promise<Lecture> {
  try {
    const reponse = await fetch(`/api/documents/${id}`, { signal });
    // Le portier renvoie vers la connexion quand la session est finie.
    const recue: ReponseLecture = reponse.redirected
      ? { etat: "session_expiree" }
      : await reponse.json();
    if (recue.etat !== "session_expiree") return recue;
  } catch {
    return { etat: "panne" };
  }
  const { pathname, search } = window.location;
  return ouvrirPage(
    adresseConnexion({ message: "session-expiree", retour: pathname + search }),
  );
}

type Props = {
  /** Ce que la liste sait déjà : affiché tout de suite. */
  resume: ResumeDocument;
  onFermer: () => void;
  /** « Réessayer » a été cliqué ici : la liste le montre aussi. */
  onRelance: (id: string, statut: Statut) => void;
};

/** Lire un document sans quitter la liste. Le navigateur rend le focus au titre. */
export function VoletDocument({ resume, onFermer, onRelance }: Props) {
  const volet = useRef<HTMLDialogElement>(null);
  const appuiDehors = useRef(false);
  const [essai, setEssai] = useState(0);
  const [lecture, setLecture] = useState<Lecture>({ etat: "chargement" });
  const { relire } = useEspaceStable();

  useLayoutEffect(() => {
    const element = volet.current;
    if (element && !element.open) element.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    const abandon = new AbortController();
    const delai = setTimeout(() => abandon.abort(), DELAI);
    let affiche = true;
    void lire(resume.id, abandon.signal).then((recue) => {
      clearTimeout(delai);
      if (!affiche) return;
      setLecture(recue);
      // L'écran se masque alors, et demande le code.
      if (recue.etat === "verrouille") void relire();
    });
    return () => {
      affiche = false;
      clearTimeout(delai);
      abandon.abort();
    };
  }, [resume.id, essai, relire]);

  const document = lecture.etat === "lu" ? lecture.document : resume;

  return (
    <dialog
      ref={volet}
      aria-labelledby="volet-titre"
      // En développement, React ferme puis rouvre le volet : il est alors ouvert.
      onClose={(evenement) => {
        if (!evenement.currentTarget.open) onFermer();
      }}
      // Un clic à côté ferme ; sélectionner du texte en débordant, non.
      onPointerDown={(evenement) => {
        appuiDehors.current = evenement.target === evenement.currentTarget;
      }}
      onClick={(evenement) => {
        if (appuiDehors.current && evenement.target === evenement.currentTarget) {
          onFermer();
        }
      }}
      className="mr-0 ml-auto h-dvh max-h-none w-full max-w-none bg-surface text-text shadow-float backdrop:bg-veil md:max-w-[480px]"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start gap-3 border-b border-border p-4 md:p-5">
          <div className="grid min-w-0 flex-1 gap-2">
            <h2 id="volet-titre" className="text-h2 wrap-anywhere">
              {document.titre}
            </h2>
            <InfosSuivies document={document} onRelance={onRelance} />
          </div>
          <button
            type="button"
            onClick={onFermer}
            className="-mt-1.5 -mr-2 grid size-11 shrink-0 place-items-center rounded-md text-text-muted hover:bg-background hover:text-text"
          >
            <IconeFermer />
            <span className="sr-only">Fermer le document</span>
          </button>
        </div>
        {/* Au clavier, les flèches font défiler ce texte. */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Contenu du document"
          aria-busy={lecture.etat === "chargement"}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 -outline-offset-2 md:p-5"
        >
          {lecture.etat === "chargement" && <Squelette lignes={5} />}
          {lecture.etat === "lu" && <ContenuDocument document={lecture.document} />}
          {lecture.etat === "introuvable" && (
            <EncadreErreur>
              Ce contenu n&apos;existe pas ou ne vous est pas accessible.
            </EncadreErreur>
          )}
          {lecture.etat === "verrouille" && (
            <EncadreErreur>Votre espace personnel est verrouillé.</EncadreErreur>
          )}
          {lecture.etat === "panne" && (
            <EncadreErreur>
              <div className="grid justify-items-start gap-3">
                <p>
                  Impossible de charger ce document. Vérifiez votre connexion
                  puis réessayez.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLecture({ etat: "chargement" });
                    setEssai(essai + 1);
                  }}
                  className={boutonSecondaire}
                >
                  <IconeReessayer />
                  Réessayer
                </button>
              </div>
            </EncadreErreur>
          )}
        </div>
        <div className="border-t border-border p-4 md:px-5">
          <Link href={adresseDocument(resume.id)} className={boutonSecondaire}>
            <IconeDocument />
            Ouvrir la page du document
          </Link>
        </div>
      </div>
    </dialog>
  );
}
