import { REGLES_MOT_DE_PASSE } from "@/lib/comptes/mot-de-passe";

import { IconeCoche } from "./icones";

/** Chaque règle se coche en direct, pendant la saisie. */
export function ReglesMotDePasse({ motDePasse }: { motDePasse: string }) {
  return (
    <ul className="grid gap-1 sm:grid-cols-2">
      {REGLES_MOT_DE_PASSE.map(({ libelle, respectee }) => {
        const ok = respectee(motDePasse);
        return (
          <li
            key={libelle}
            className={`flex items-center gap-1.5 ${ok ? "text-success" : ""}`}
          >
            <span
              aria-hidden="true"
              className="grid size-4 shrink-0 place-items-center"
            >
              {ok ? (
                <IconeCoche className="size-4" />
              ) : (
                <span className="size-1.5 rounded-full bg-border-strong" />
              )}
            </span>
            {libelle}
            {ok && <span className="sr-only"> : c&apos;est bon</span>}
          </li>
        );
      })}
    </ul>
  );
}
