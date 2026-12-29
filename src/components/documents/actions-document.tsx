"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import {
  supprimer,
  type ReponseSuppression,
} from "@/app/(application)/documents/actions";
import { EncadreErreur } from "@/components/encadre";
import { useEspaceStable } from "@/components/espace/contexte-espace";
import { FenetreConfirmation } from "@/components/fenetre-confirmation";
import {
  IconeModifier,
  IconeRoue,
  IconeSupprimer,
  IconeTelecharger,
} from "@/components/icones";
import { useMessageFlottant } from "@/components/message-flottant";
import {
  boutonDanger,
  boutonSecondaire,
  boutonSupprimer,
} from "@/components/styles";
import {
  BIBLIOTHEQUE,
  ESPACE,
  adresseConnexion,
  adresseModification,
} from "@/lib/adresses";
import type { Categorie, ResumeDocument } from "@/lib/donnees/documents";
import { ouvrirPage } from "@/lib/ouvrir-page";

import { ChangerCategorie } from "./changer-categorie";

import { useTelechargement } from "./telechargement";

const VERROUILLE =
  "Votre espace personnel est verrouillé. Ouvrez-le, puis réessayez.";
const ERREURS = {
  verrouille: VERROUILLE,
  panne:
    "Impossible de supprimer ce document. Vérifiez votre connexion puis réessayez.",
  introuvable: "Ce contenu n'existe pas ou ne vous est pas accessible.",
};

type Props = {
  document: Pick<
    ResumeDocument,
    "id" | "titre" | "modifiable" | "visibilite" | "categorie"
  >;
  /** Sur la page du document, la suppression ramène à la bibliothèque, ou à l'espace. */
  surSaPage?: boolean;
  /** Dans l'administration seulement : ajoute « Changer de catégorie ». */
  categories?: Categorie[];
};

/**
 * « Télécharger » pour toute personne qui peut lire le document ; « Modifier » et
 * « Supprimer » pour son auteur, et pour l'administrateur si le document est partagé.
 * Sur téléphone, les boutons occupent toute la largeur.
 */
export function ActionsDocument({
  document,
  surSaPage = false,
  categories,
}: Props) {
  const { id, titre, modifiable, visibilite } = document;
  const { etat, telecharger } = useTelechargement(id);
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2 max-md:*:flex-1">
        <button
          type="button"
          onClick={telecharger}
          aria-disabled={etat === "enCours"}
          className={`${boutonSecondaire} max-md:min-w-full`}
        >
          {etat === "enCours" ? <IconeRoue /> : <IconeTelecharger />}
          Télécharger
          <span className="sr-only"> {titre}</span>
        </button>
        {modifiable && (
          <ActionsAuteur
            id={id}
            titre={titre}
            visibilite={visibilite}
            surSaPage={surSaPage}
          >
            {categories && (
              <ChangerCategorie document={document} categories={categories} />
            )}
          </ActionsAuteur>
        )}
      </div>
      {(etat === "erreur" || etat === "verrouille") && (
        // La largeur reste celle des boutons.
        <div className="w-0 min-w-full">
          <EncadreErreur>
            {etat === "verrouille"
              ? VERROUILLE
              : "Impossible de télécharger ce document. Vérifiez votre connexion puis réessayez."}
          </EncadreErreur>
        </div>
      )}
    </div>
  );
}

function ActionsAuteur({
  id,
  titre,
  visibilite,
  surSaPage,
  children,
}: Omit<Props["document"], "modifiable" | "categorie"> & {
  surSaPage: boolean;
  /** Entre « Modifier » et « Supprimer ». */
  children?: ReactNode;
}) {
  const personnel = visibilite === "personnel";
  const { replace, refresh } = useRouter();
  const annoncer = useMessageFlottant();
  const { relire } = useEspaceStable();
  const [ouverte, setOuverte] = useState(false);
  const [erreur, setErreur] = useState<keyof typeof ERREURS>();
  const [enCours, demarrer] = useTransition();
  const supprime = useRef(false);

  // Next.js garde la page quittée en mémoire : au retour, la fenêtre est fermée.
  useLayoutEffect(() => () => setOuverte(false), []);
  // Le bouton disparaît avec le document : le clavier reprend au début du contenu.
  // Annoncé avant, le message passerait derrière la fenêtre encore ouverte.
  useEffect(
    () => () => {
      if (!supprime.current) return;
      supprime.current = false;
      document.getElementById("contenu")?.focus({ preventScroll: true });
      annoncer("Document supprimé.");
    },
    [annoncer],
  );

  const confirmer = () => {
    if (enCours) return;
    setErreur(undefined);
    demarrer(async () => {
      let reponse: ReponseSuppression;
      try {
        reponse = await supprimer(id);
      } catch {
        reponse = "panne";
      }
      if (reponse === "session_expiree") {
        const { pathname, search } = window.location;
        return ouvrirPage(
          adresseConnexion({
            message: "session-expiree",
            retour: pathname + search,
          }),
        );
      }
      if (reponse === "verrouille") void relire();
      if (reponse !== "supprime") return setErreur(reponse);
      supprime.current = true;
      // La fenêtre reste affichée jusqu'à l'arrivée de la nouvelle liste.
      demarrer(() => {
        if (surSaPage) replace(personnel ? ESPACE : BIBLIOTHEQUE);
        // Oublie aussi les pages gardées pour la flèche Retour.
        refresh();
      });
    });
  };

  const fermer = () => {
    if (enCours) return;
    setOuverte(false);
    // Déjà supprimé dans un autre onglet : la page affichée n'est plus à jour.
    if (erreur === "introuvable") refresh();
    setErreur(undefined);
  };

  return (
    <>
      <Link href={adresseModification(id)} className={boutonSecondaire}>
        <IconeModifier />
        Modifier
        <span className="sr-only"> {titre}</span>
      </Link>
      {children}
      <button
        type="button"
        onClick={() => setOuverte(true)}
        className={boutonSupprimer}
      >
        <IconeSupprimer />
        Supprimer
        <span className="sr-only"> {titre}</span>
      </button>
      {ouverte && (
        <FenetreConfirmation
          id="supprimer"
          titre={`Supprimer « ${titre} » ?`}
          description={`Il disparaîtra de ${personnel ? "votre espace personnel" : "la bibliothèque"}, avec son fichier. Cette action est définitive.`}
          erreur={erreur && ERREURS[erreur]}
          action={
            // Jamais désactivé : il perdrait le focus.
            <button
              type="button"
              aria-disabled={enCours}
              onClick={confirmer}
              className={boutonDanger}
            >
              {enCours && <IconeRoue />}
              {enCours ? "Suppression…" : "Supprimer"}
            </button>
          }
          retour="Annuler"
          apparenceRetour={boutonSecondaire}
          onRetour={fermer}
        />
      )}
    </>
  );
}
