import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from "react";

import type { ReponseAdministration } from "@/app/(application)/admin/actions";
import { demanderConnexion } from "@/lib/demander-connexion";

import { useMessageFlottant } from "./message-flottant";

/**
 * Une fenêtre qui fait une action de l'administration. Elle reste affichée jusqu'à
 * l'arrivée de la page à jour, puis `message` confirme.
 */
export function useFenetreAction(message: string) {
  const { refresh } = useRouter();
  const annoncer = useMessageFlottant();
  const [ouverte, setOuverte] = useState(false);
  const [erreur, setErreur] = useState<string>();
  const [enCours, demarrer] = useTransition();
  const fait = useRef(false);
  const perimee = useRef(false);

  // Next.js garde la page quittée en mémoire : au retour, la fenêtre est fermée.
  useLayoutEffect(() => () => setOuverte(false), []);
  // Annoncé avant, le message passerait derrière la fenêtre encore ouverte.
  useEffect(() => {
    if (ouverte || !fait.current) return;
    fait.current = false;
    annoncer(message);
  }, [ouverte, annoncer, message]);
  // La ligne a quitté la liste avec son bouton : le clavier reprend au début du contenu.
  useEffect(
    () => () => {
      if (!fait.current) return;
      fait.current = false;
      document.getElementById("contenu")?.focus({ preventScroll: true });
      annoncer(message);
    },
    [annoncer, message],
  );

  return {
    ouverte,
    erreur,
    setErreur,
    enCours,
    ouvrir: () => {
      setErreur(undefined);
      setOuverte(true);
    },
    fermer: () => {
      if (enCours) return;
      setOuverte(false);
      // Changée ailleurs : la page affichée n'est plus à jour.
      if (perimee.current) refresh();
      perimee.current = false;
    },
    lancer: (action: () => Promise<ReponseAdministration>) => {
      if (enCours) return;
      setErreur(undefined);
      demarrer(async () => {
        const reponse = await action().catch(() => ({ etat: "panne" }) as const);
        switch (reponse.etat) {
          case "session_expiree":
            return demanderConnexion();
          case "panne":
            return setErreur(
              "Impossible d'enregistrer. Vérifiez votre connexion puis réessayez.",
            );
          case "introuvable":
            perimee.current = true;
            return setErreur(
              "Ce contenu n'existe pas ou ne vous est pas accessible.",
            );
          case "refuse":
            perimee.current = true;
            return setErreur(reponse.erreur);
          case "fait":
            fait.current = true;
            demarrer(() => {
              setOuverte(false);
              refresh();
            });
        }
      });
    },
  };
}
