"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from "react";

import {
  supprimer,
  type ReponseSuppression,
} from "@/app/(application)/documents/actions";
import { FenetreConfirmation } from "@/components/fenetre-confirmation";
import { IconeModifier, IconeRoue, IconeSupprimer } from "@/components/icones";
import { useMessageFlottant } from "@/components/message-flottant";
import {
  boutonDanger,
  boutonSecondaire,
  boutonSupprimer,
} from "@/components/styles";
import {
  BIBLIOTHEQUE,
  adresseConnexion,
  adresseModification,
} from "@/lib/adresses";
import type { ResumeDocument } from "@/lib/donnees/documents";
import { ouvrirPage } from "@/lib/ouvrir-page";

const ERREURS = {
  panne:
    "Impossible de supprimer ce document. Vérifiez votre connexion puis réessayez.",
  introuvable: "Ce contenu n'existe pas ou ne vous est pas accessible.",
};

type Props = Pick<ResumeDocument, "id" | "titre"> & {
  /** Sur la page du document, la suppression ramène à la bibliothèque. */
  surSaPage?: boolean;
};

/** « Modifier » et « Supprimer » : à n'afficher que si le document est modifiable. */
export function ActionsDocument({ id, titre, surSaPage = false }: Props) {
  const { replace, refresh } = useRouter();
  const annoncer = useMessageFlottant();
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
      if (reponse !== "supprime") return setErreur(reponse);
      supprime.current = true;
      // La fenêtre reste affichée jusqu'à l'arrivée de la nouvelle liste.
      demarrer(() => {
        if (surSaPage) replace(BIBLIOTHEQUE);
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
    <div className="flex flex-wrap gap-2">
      <Link href={adresseModification(id)} className={boutonSecondaire}>
        <IconeModifier />
        Modifier
        <span className="sr-only"> {titre}</span>
      </Link>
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
          description="Il disparaîtra de la bibliothèque, avec son fichier. Cette action est définitive."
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
    </div>
  );
}
