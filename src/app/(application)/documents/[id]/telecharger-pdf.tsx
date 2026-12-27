"use client";

import { useState } from "react";

import { EncadreErreur } from "@/components/encadre";
import { IconeRoue, IconeTelecharger } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { adresseConnexion } from "@/lib/adresses";
import type { ReponsePdf } from "@/lib/donnees/documents";
import { ouvrirPage } from "@/lib/ouvrir-page";

const DELAI = 15_000;

/** Rend le PDF d'origine. Le lien est créé au clic, car il dure 60 secondes. */
export function TelechargerPdf({ id }: { id: string }) {
  const [etat, setEtat] = useState<"repos" | "enCours" | "erreur">("repos");

  const telecharger = async () => {
    if (etat === "enCours") return;
    setEtat("enCours");
    let recue: ReponsePdf;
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
    if (recue.etat === "session_expiree") {
      return ouvrirPage(
        adresseConnexion({
          message: "session-expiree",
          retour: window.location.pathname,
        }),
      );
    }
    if (recue.etat !== "pret") return setEtat("erreur");
    // Supabase répond par un fichier à enregistrer : la page reste affichée.
    window.location.assign(recue.adresse);
    setEtat("repos");
  };

  return (
    <div className="grid justify-items-start gap-3">
      <button
        type="button"
        onClick={telecharger}
        aria-disabled={etat === "enCours"}
        className={boutonSecondaire}
      >
        {etat === "enCours" ? <IconeRoue /> : <IconeTelecharger />}
        Télécharger le PDF
      </button>
      {etat === "erreur" && (
        <EncadreErreur>
          Impossible de télécharger ce PDF. Vérifiez votre connexion puis réessayez.
        </EncadreErreur>
      )}
    </div>
  );
}
