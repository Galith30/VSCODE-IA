import type { Metadata } from "next";
import { Suspense } from "react";

import { Squelette } from "@/components/squelette";
import { libelleRole } from "@/lib/comptes/profil";
import { exigerProfil } from "@/lib/donnees/session";

export const metadata: Metadata = { title: "Tableau de bord" };

export default function PageAccueil() {
  return (
    <Suspense fallback={<Squelette lignes={2} />}>
      <Accueil />
    </Suspense>
  );
}

/** Accueil provisoire : le vrai tableau de bord arrive avec l'epic 3. */
async function Accueil() {
  const profil = await exigerProfil();

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="min-w-0 text-h1-phone wrap-anywhere md:text-h1">
          Bonjour {profil.prenom}
        </h1>
        <span className="rounded-full border border-ai-border bg-ai-soft px-2 py-1 text-small leading-none text-primary">
          {libelleRole(profil.role)}
        </span>
      </div>
      <p className="text-text-muted">Votre compte est prêt.</p>
    </div>
  );
}
