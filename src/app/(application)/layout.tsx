import { Suspense } from "react";

import { CadreApplication } from "@/components/cadre-application";
import { initiales, libelleRole } from "@/lib/comptes/profil";
import { lireProfil } from "@/lib/donnees/session";

export default function LayoutApplication({ children }: LayoutProps<"/">) {
  return (
    <CadreApplication
      identite={
        <Suspense
          fallback={
            <div className="h-[34px] animate-skeleton rounded-sm bg-skeleton" />
          }
        >
          <Identite />
        </Suspense>
      }
    >
      {children}
    </CadreApplication>
  );
}

/** Le nom et le rôle, en bas du menu. C'est la page qui redirige ou signale une panne. */
async function Identite() {
  const resultat = await lireProfil();
  if (resultat.etat !== "connecte") return null;
  const { nom, role } = resultat.profil;

  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="grid size-[34px] shrink-0 place-items-center rounded-full bg-highlight text-label font-semibold text-primary-hover"
      >
        {initiales(nom)}
      </span>
      <span className="grid min-w-0">
        <span className="text-label font-semibold wrap-anywhere">{nom}</span>
        <span className="text-small text-text-muted">{libelleRole(role)}</span>
      </span>
    </div>
  );
}
