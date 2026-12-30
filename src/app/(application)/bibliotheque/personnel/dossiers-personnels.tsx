"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";

import { ChampRecherche } from "@/components/documents/champ-recherche";
import { EtatVide } from "@/components/documents/etat-vide";
import {
  MessageSecours,
  classement,
  conseil,
} from "@/components/documents/mode-recherche";
import { EncadreErreur } from "@/components/encadre";
import { useEspaceStable } from "@/components/espace/contexte-espace";
import { IconeReessayer } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { demanderConnexion } from "@/lib/demander-connexion";
import type { ReponseRecherche, ResumeDocument } from "@/lib/donnees/documents";

import { ListeDocuments } from "../liste";

import { chercher } from "./actions";

type Props = {
  documents: ResumeDocument[];
  total: number;
  /** « Ajouter un dossier client ». */
  children: ReactNode;
};

/**
 * Mes dossiers, et la recherche dans mes dossiers. Les mots et les résultats vivent
 * seulement ici : ils disparaissent quand l'espace se verrouille.
 */
export function DossiersPersonnels({ documents, total, children }: Props) {
  const { relire } = useEspaceStable();
  const [recherche, setRecherche] = useState("");
  const [resultat, setResultat] = useState<{
    mots: string;
    /** Les dossiers affichés avant la recherche. */
    connus: Set<string>;
    reponse: ReponseRecherche;
  }>();
  const reponse = resultat?.reponse;
  const mode = reponse?.etat === "trouve" ? reponse.mode : undefined;
  const [enCours, demarrer] = useTransition();
  const derniere = useRef(0);

  const presents = new Set(documents.map(({ id }) => id));

  const lancer = (mots: string) => {
    const numero = ++derniere.current;
    setRecherche(mots);
    demarrer(async () => {
      if (!mots) return setResultat(undefined);
      const recue = await chercher(mots).catch(
        () => ({ etat: "panne" }) as const,
      );
      // Une recherche plus récente est partie entre-temps.
      if (numero !== derniere.current) return;
      if (recue.etat === "session_expiree") return demanderConnexion();
      // L'écran se masque alors, et demande le code.
      if (recue.etat === "verrouille") void relire();
      demarrer(() => setResultat({ mots, connus: presents, reponse: recue }));
    });
  };

  // Un dossier supprimé depuis la recherche quitte aussi les résultats. Un dossier
  // ajouté sur un autre appareil, absent de la liste, y reste.
  const trouves =
    resultat?.reponse.etat === "trouve"
      ? resultat.reponse.documents.filter(
          ({ id }) => presents.has(id) || !resultat.connus.has(id),
        )
      : [];
  const nombre =
    reponse?.etat === "trouve"
      ? reponse.total - (reponse.documents.length - trouves.length)
      : total;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-72">
          <ChampRecherche
            libelle="Rechercher dans mes dossiers"
            valeur={recherche}
            enCours={enCours}
            parLeSens
            onChercher={lancer}
          />
        </div>
        {children}
      </div>
      <div
        aria-busy={enCours}
        className={`grid gap-4 ${enCours ? "opacity-60" : ""}`}
      >
        {reponse && reponse.etat !== "trouve" ? (
          <EncadreErreur>
            <div className="grid justify-items-start gap-3">
              <p>
                {reponse.etat === "verrouille"
                  ? "Votre espace personnel est verrouillé."
                  : "Impossible de chercher pour le moment. Vérifiez votre connexion puis réessayez."}
              </p>
              <button
                type="button"
                onClick={() => lancer(recherche)}
                className={boutonSecondaire}
              >
                <IconeReessayer />
                Réessayer
              </button>
            </div>
          </EncadreErreur>
        ) : (
          <>
            <MessageSecours mode={mode} />
            <p role="status" className="text-text-muted wrap-anywhere">
              {nombre} dossier{nombre > 1 ? "s" : ""}
              {resultat && ` pour « ${resultat.mots} »`}
              {nombre > 0 && classement(mode)}
            </p>
            {resultat && nombre === 0 ? (
              <EtatVide
                titre={`Aucun dossier ne correspond à « ${resultat.mots} »`}
                texte={conseil(mode)}
              >
                <button
                  type="button"
                  onClick={() => lancer("")}
                  className={boutonSecondaire}
                >
                  Effacer la recherche
                </button>
              </EtatVide>
            ) : (
              <ListeDocuments
                key={resultat?.mots}
                documents={resultat ? trouves : documents}
                total={nombre}
                filtres={null}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}
