import Link from "next/link";
import type { ReactNode } from "react";

import { IconeCadenas, IconeGlobe } from "@/components/icones";
import { BIBLIOTHEQUE, ESPACE } from "@/lib/adresses";

const onglet =
  "inline-flex min-h-11 items-center gap-1.5 border-b-2 border-transparent px-2 text-label text-text-muted hover:text-text aria-[current=page]:font-semibold sm:px-3";

type Props = {
  actif: "partages" | "personnel";
  /** Le nombre de documents partagés : « (18) ». */
  compteur?: ReactNode;
};

/** Jamais de nombre sur l'espace personnel : il révélerait son contenu. */
export function Onglets({ actif, compteur }: Props) {
  return (
    <nav
      aria-label="Parties de la bibliothèque"
      className="flex border-b border-border"
    >
      <Link
        href={BIBLIOTHEQUE}
        aria-current={actif === "partages" ? "page" : undefined}
        className={`${onglet} aria-[current=page]:border-shared aria-[current=page]:text-shared`}
      >
        <IconeGlobe />
        <span>
          Documents partagés
          {compteur}
        </span>
      </Link>
      <Link
        href={ESPACE}
        aria-current={actif === "personnel" ? "page" : undefined}
        className={`${onglet} aria-[current=page]:border-personal aria-[current=page]:text-personal`}
      >
        <IconeCadenas />
        <span>
          Mon espace<span className="max-sm:sr-only"> personnel</span>
        </span>
      </Link>
    </nav>
  );
}
