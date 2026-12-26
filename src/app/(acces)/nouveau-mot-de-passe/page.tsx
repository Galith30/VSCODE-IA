import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LienCookies } from "@/components/cookies";
import { Logo } from "@/components/logo";
import { Squelette } from "@/components/squelette";
import { lien } from "@/components/styles";
import { CONNEXION } from "@/lib/adresses";
import { lireJeton } from "@/lib/comptes/lien";

import { FormulaireNouveau } from "./formulaire-nouveau";

export const metadata: Metadata = {
  title: "Nouveau mot de passe",
  robots: { index: false },
  // L'adresse contient le lien secret : elle n'est donnée à aucun autre site.
  referrer: "same-origin",
};

type Parametres = PageProps<"/nouveau-mot-de-passe">["searchParams"];

export default function PageNouveauMotDePasse({
  searchParams,
}: PageProps<"/nouveau-mot-de-passe">) {
  return (
    <main className="mx-auto grid w-full max-w-[452px] gap-6 px-4 py-10">
      <Logo />
      <h1 className="text-h1-phone md:text-h1">Nouveau mot de passe</h1>
      <Suspense fallback={<Squelette lignes={3} />}>
        <Contenu searchParams={searchParams} />
      </Suspense>
      <p>
        <Link href={CONNEXION} className={lien}>
          Retour à la connexion
        </Link>
      </p>
      <LienCookies />
    </main>
  );
}

/** Ouvrir la page ne consomme pas le lien : il est vérifié à l'enregistrement. */
async function Contenu({ searchParams }: { searchParams: Parametres }) {
  return <FormulaireNouveau jeton={lireJeton((await searchParams).jeton)} />;
}
