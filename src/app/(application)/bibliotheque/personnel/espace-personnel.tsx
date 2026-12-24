"use client";

import { useEffect } from "react";

import { EncadreErreur } from "@/components/encadre";
import { EchecVerrouillage } from "@/components/espace/coffre";
import { useEspace } from "@/components/espace/contexte-espace";
import { RondCadenas } from "@/components/espace/elements";
import {
  IconeCadenas,
  IconeCadenasOuvert,
  IconeReessayer,
} from "@/components/icones";
import { Squelette } from "@/components/squelette";
import { boutonPrincipal, boutonSecondaire } from "@/components/styles";

import { FormulaireCreation } from "./formulaire-creation";

/** L'écran suit l'état de l'espace, partagé avec le coffre du menu. */
export function EspacePersonnel() {
  const { etat, relire, setFenetre } = useEspace();
  const ferme = etat === "verrouille" || etat === "bloque";

  // Sur cette page, la fenêtre du code s'ouvre d'elle-même.
  useEffect(() => {
    if (!ferme) return;
    setFenetre("code");
    return () => setFenetre(null);
  }, [ferme, setFenetre]);

  if (etat === "chargement") return <Squelette lignes={3} />;
  if (etat === "panne") {
    return (
      <EncadreErreur>
        <div className="grid justify-items-start gap-3">
          <p>
            Impossible de charger votre espace personnel. Vérifiez votre
            connexion puis réessayez.
          </p>
          <button
            type="button"
            onClick={() => void relire()}
            className={boutonSecondaire}
          >
            <IconeReessayer />
            Réessayer
          </button>
        </div>
      </EncadreErreur>
    );
  }
  if (etat === "a_creer") return <FormulaireCreation />;
  if (etat === "ouvert") return <EspaceOuvert />;

  return (
    <div className="grid justify-items-start gap-4">
      <p>Votre espace personnel est verrouillé. Son contenu est masqué.</p>
      <button
        type="button"
        onClick={() => setFenetre("code")}
        className={boutonPrincipal}
      >
        <IconeCadenasOuvert />
        Ouvrir mon espace
      </button>
      {/* Toujours trois blocs : ils ne disent rien du nombre de dossiers. */}
      <div aria-hidden="true" className="grid w-full gap-3">
        {[1, 2, 3].map((bloc) => (
          <div
            key={bloc}
            className="h-16 rounded-lg border border-dashed border-border bg-[repeating-linear-gradient(135deg,var(--color-surface-sunken)_0_12px,var(--color-background)_12px_24px)]"
          />
        ))}
      </div>
    </div>
  );
}

/** Vide pour l'instant : l'ajout d'un dossier client arrive avec la story 2.8. */
function EspaceOuvert() {
  const { verrouiller, echecVerrouillage } = useEspace();
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-success-border bg-success-soft px-3.5 py-3 font-medium text-success">
        <IconeCadenasOuvert />
        <p role="status" className="min-w-0 flex-1 basis-60">
          Espace ouvert · il se verrouille après 15 minutes sans activité.
        </p>
        <button
          type="button"
          onClick={() => void verrouiller()}
          className={boutonSecondaire}
        >
          <IconeCadenas />
          Verrouiller maintenant
        </button>
      </div>
      {echecVerrouillage && <EchecVerrouillage />}
      <div className="grid justify-items-center gap-2.5 rounded-lg border border-border bg-surface px-6 py-10 text-center shadow-flat">
        <RondCadenas />
        <h2 className="text-h2">Votre espace est prêt</h2>
        <p className="max-w-[440px] text-text-muted">
          Vous pourrez y ranger vos dossiers clients : ils ne seront visibles
          que par vous, jamais partagés.
        </p>
      </div>
    </div>
  );
}
