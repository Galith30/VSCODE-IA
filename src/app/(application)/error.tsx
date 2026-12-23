"use client";

import { EncadreErreur } from "@/components/encadre";
import { IconeReessayer } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";

export default function ErreurPage({ retry }: { retry: () => void }) {
  return (
    <EncadreErreur>
      <div className="grid justify-items-start gap-3">
        <p>
          Impossible de charger cette page. Vérifiez votre connexion puis
          réessayez.
        </p>
        <button type="button" onClick={() => retry()} className={boutonSecondaire}>
          <IconeReessayer />
          Réessayer
        </button>
      </div>
    </EncadreErreur>
  );
}
