"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";

import { ActionsDocument } from "@/components/documents/actions-document";
import { MessagePreparation, useStatuts } from "@/components/documents/preparation";
import {
  ExtraitDocument,
  InfosDocument,
  TexteSurligne,
} from "@/components/documents/elements";
import { IconeRoue } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { BIBLIOTHEQUE, adresseDocument } from "@/lib/adresses";
import {
  NOMBRE_MAX,
  PAS,
  adresseBibliotheque,
  type Filtres,
} from "@/lib/documents/filtres";
import type { Categorie, ResumeDocument } from "@/lib/donnees/documents";

import { VoletDocument } from "./volet-document";

type Props = {
  documents: ResumeDocument[];
  /** Tous ceux du filtre, même s'ils ne sont pas encore affichés. */
  total: number;
  /**
   * `null` dans l'espace personnel, sans filtre. Tous les dossiers sont alors déjà là :
   * l'adresse, encore visible une fois l'espace verrouillé, ne dit pas leur nombre.
   */
  filtres: Filtres | null;
  /** L'adresse de la page qui montre cette liste. */
  page?: string;
  /** Dans l'administration : ajoute « Changer de catégorie ». */
  categories?: Categorie[];
};

export function ListeDocuments({
  documents: recus,
  total,
  filtres,
  page = BIBLIOTHEQUE,
  categories,
}: Props) {
  const { replace } = useRouter();
  const [enCours, demarrer] = useTransition();
  const [montres, setMontres] = useState(PAS);
  const { suivis, relance } = useStatuts(recus);
  const documents = filtres ? suivis : suivis.slice(0, montres);
  const [ouvert, setOuvert] = useState<ResumeDocument | null>(null);

  const liste = useRef<HTMLUListElement>(null);
  /** Le rang du premier document demandé par « Afficher plus ». */
  const premierNouveau = useRef<number>(undefined);

  // Au dernier « Afficher plus », le bouton disparaît avec le focus : le
  // clavier reprend au premier document ajouté.
  useEffect(() => {
    const rang = premierNouveau.current;
    if (rang === undefined || documents.length <= rang) return;
    premierNouveau.current = undefined;
    if (window.document.activeElement !== window.document.body) return;
    liste.current?.children[rang]
      ?.querySelector("a")
      ?.focus({ preventScroll: true });
  }, [documents.length]);

  // Next.js garde la page quittée en mémoire : au retour, le volet est fermé.
  useLayoutEffect(() => () => setOuvert(null), []);

  const afficherPlus = () => {
    premierNouveau.current = documents.length;
    const nombre = documents.length + PAS;
    if (!filtres) return setMontres(nombre);
    demarrer(() =>
      replace(adresseBibliotheque({ ...filtres, nombre }, page), {
        scroll: false,
      }),
    );
  };

  return (
    <>
      <ul ref={liste} className="grid gap-3">
        {documents.map((document, rang) => (
          <li
            key={document.id}
            className={`flex flex-col gap-3 rounded-lg border bg-surface p-4 shadow-flat ${
              // Avec quatre boutons, ils passent sous le titre.
              categories ? "" : "md:flex-row md:items-center"
            } ${
              document.visibilite === "personnel"
                ? "border-personal-border"
                : "border-border"
            }`}
          >
            <div className="grid min-w-0 flex-1 gap-2">
              <h2 className="text-h3">
                <Link
                  href={adresseDocument(document.id)}
                  aria-haspopup="dialog"
                  onClick={(evenement) => {
                    // Ctrl + clic ouvre la page complète dans un nouvel onglet.
                    if (
                      evenement.ctrlKey ||
                      evenement.metaKey ||
                      evenement.shiftKey ||
                      evenement.altKey
                    ) {
                      return;
                    }
                    evenement.preventDefault();
                    setOuvert(document);
                  }}
                  className="inline-flex min-h-11 items-center wrap-anywhere text-primary hover:text-primary-hover hover:underline md:min-h-6"
                >
                  {document.titre_trouve ? (
                    // Un seul bloc : le lien aligne ses enfants, sinon il collerait les mots.
                    <span>
                      <TexteSurligne extrait={document.titre_trouve} />
                    </span>
                  ) : (
                    document.titre
                  )}
                </Link>
              </h2>
              <InfosDocument
                document={document}
                filtre={
                  filtres
                    ? adresseBibliotheque(
                        {
                          ...filtres,
                          categorie: document.categorie.id,
                          nombre: PAS,
                        },
                        page,
                      )
                    : undefined
                }
              />
              <ExtraitDocument document={document} />
              {document.statut?.statut === "erreur" && (
                <MessagePreparation
                  document={document}
                  onRelance={(id, statut) => {
                    // « Réessayer » disparaît : le clavier reprend au titre.
                    if (statut.statut !== "erreur") {
                      liste.current?.children[rang]
                        ?.querySelector("a")
                        ?.focus({ preventScroll: true });
                    }
                    relance(id, statut);
                  }}
                />
              )}
            </div>
            <ActionsDocument document={document} categories={categories} />
          </li>
        ))}
      </ul>
      {documents.length < total &&
        (documents.length < NOMBRE_MAX ? (
          <button
            type="button"
            // Jamais désactivé : il perdrait le focus.
            onClick={() => !enCours && afficherPlus()}
            className={`${boutonSecondaire} justify-self-center`}
          >
            {enCours && <IconeRoue />}
            Afficher plus
          </button>
        ) : (
          <p className="text-center text-text-muted">
            Seuls les {NOMBRE_MAX} premiers documents sont affichés.
            {filtres && " Choisissez une catégorie pour voir les autres."}
          </p>
        ))}
      {ouvert && (
        <VoletDocument
          key={ouvert.id}
          resume={ouvert}
          onFermer={() => setOuvert(null)}
          onRelance={relance}
        />
      )}
    </>
  );
}
