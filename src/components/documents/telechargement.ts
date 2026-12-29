import { useState } from "react";

import { useEspaceStable } from "@/components/espace/contexte-espace";
import { adresseConnexion } from "@/lib/adresses";
import type { ReponseTelechargement } from "@/lib/donnees/documents";
import { ouvrirPage } from "@/lib/ouvrir-page";

const DELAI = 15_000;

function enregistrer(nom: string, texte: string) {
  const adresse = URL.createObjectURL(
    new Blob([texte], { type: "text/plain;charset=utf-8" }),
  );
  const lien = document.createElement("a");
  lien.href = adresse;
  lien.download = nom;
  lien.click();
  // Le navigateur a besoin d'un moment pour lire l'adresse.
  setTimeout(() => URL.revokeObjectURL(adresse), 10_000);
}

/** Rend le fichier d'origine. Le lien est créé au clic, car il dure 60 secondes. */
export function useTelechargement(id: string) {
  const [etat, setEtat] = useState<
    "repos" | "enCours" | "verrouille" | "erreur"
  >("repos");
  const { relire } = useEspaceStable();

  const telecharger = async () => {
    if (etat === "enCours") return;
    setEtat("enCours");
    let recue: ReponseTelechargement;
    try {
      const reponse = await fetch(`/api/documents/${id}/fichier`, {
        signal: AbortSignal.timeout(DELAI),
      });
      // Le portier renvoie vers la connexion quand la session est finie.
      recue = reponse.redirected
        ? { etat: "session_expiree" }
        : await reponse.json();
    } catch {
      return setEtat("erreur");
    }
    switch (recue.etat) {
      case "session_expiree": {
        const { pathname, search } = window.location;
        return ouvrirPage(
          adresseConnexion({
            message: "session-expiree",
            retour: pathname + search,
          }),
        );
      }
      case "texte":
        enregistrer(recue.nom, recue.texte);
        return setEtat("repos");
      case "pret":
        // Supabase répond par un fichier à enregistrer : la page reste affichée.
        window.location.assign(recue.adresse);
        return setEtat("repos");
      case "verrouille":
        void relire();
        return setEtat("verrouille");
      default:
        return setEtat("erreur");
    }
  };

  return { etat, telecharger };
}
