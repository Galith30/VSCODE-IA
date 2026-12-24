import type { ReactNode } from "react";

import { IconeCadenas, IconeInfo } from "@/components/icones";
import { DUREE_OUVERTURE } from "@/lib/espace/etat";

/** Le cadenas ambre des fenêtres et des cartes de l'espace personnel. */
export function RondCadenas() {
  return (
    <span
      aria-hidden="true"
      className="grid size-11 shrink-0 place-items-center rounded-full border border-personal-border bg-personal-soft text-personal"
    >
      <IconeCadenas />
    </span>
  );
}

export function RappelCode({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-md border border-personal-border bg-personal-soft px-2.5 py-2 text-small text-personal">
      <IconeInfo className="mt-px size-[15px]" />
      <span>{children}</span>
    </p>
  );
}

const RAYON = 18;
const TOUR = 2 * Math.PI * RAYON;

/** L'anneau qui se vide en 15 minutes, avec les minutes restantes. */
export function Anneau({ restant }: { restant: number }) {
  const minutes = Math.ceil(restant / 60);
  const part = Math.min(1, restant / DUREE_OUVERTURE);
  return (
    <span
      role="img"
      aria-label={`Verrouillage automatique dans ${minutes} minute${minutes > 1 ? "s" : ""}`}
      className="relative size-11 shrink-0"
    >
      <svg viewBox="0 0 44 44" aria-hidden="true" className="size-11 -rotate-90">
        <circle
          cx="22"
          cy="22"
          r={RAYON}
          fill="none"
          strokeWidth="4"
          className="stroke-personal-border"
        />
        <circle
          cx="22"
          cy="22"
          r={RAYON}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={TOUR}
          strokeDashoffset={TOUR * (1 - part)}
          className="stroke-personal-ring"
        />
      </svg>
      <span
        aria-hidden="true"
        className="absolute inset-0 grid place-items-center text-small font-bold text-personal tabular-nums"
      >
        {minutes}′
      </span>
    </span>
  );
}
