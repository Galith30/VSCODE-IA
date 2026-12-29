"use client";

import type { ReactNode } from "react";

import { useEspaceStable } from "@/components/espace/contexte-espace";
import { GardePersonnel } from "@/components/espace/garde-personnel";
import { IconeCadenas, IconeCadenasOuvert } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";

import { FormulaireCreation } from "./formulaire-creation";

/** L'écran suit l'état de l'espace, partagé avec le coffre du menu. */
export function EspacePersonnel({ children }: { children: ReactNode }) {
  return (
    <GardePersonnel aCreer={<FormulaireCreation />}>
      <EspaceOuvert>{children}</EspaceOuvert>
    </GardePersonnel>
  );
}

function EspaceOuvert({ children }: { children: ReactNode }) {
  const { verrouiller } = useEspaceStable();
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
      {children}
    </div>
  );
}
