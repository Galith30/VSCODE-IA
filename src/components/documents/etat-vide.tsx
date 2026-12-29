import type { ReactNode } from "react";

import { IconeConstellation } from "@/components/icones";

type Props = { titre: string; texte: string; children: ReactNode };

/** Rien à montrer : pourquoi, et quoi faire. */
export function EtatVide({ titre, texte, children }: Props) {
  return (
    <div className="grid justify-items-center gap-2.5 rounded-lg border border-border bg-surface px-6 py-10 text-center shadow-flat">
      <IconeConstellation className="size-12 text-primary" />
      <h2 className="text-h2 max-w-full wrap-anywhere">{titre}</h2>
      <p className="max-w-[440px] text-text-muted">{texte}</p>
      {children}
    </div>
  );
}
