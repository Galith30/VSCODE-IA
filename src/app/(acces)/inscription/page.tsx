import type { Metadata } from "next";
import Link from "next/link";

import { LienCookies } from "@/components/cookies";
import { Logo } from "@/components/logo";
import { lien } from "@/components/styles";
import { CONNEXION } from "@/lib/adresses";

import { FormulaireInscription } from "./formulaire-inscription";

export const metadata: Metadata = { title: "Inscription" };

export default function PageInscription() {
  return (
    <main className="mx-auto grid w-full max-w-[452px] gap-6 px-4 py-10">
      <Logo />
      <h1 className="text-h1-phone md:text-h1">Créer votre compte</h1>
      <FormulaireInscription />
      <p>
        Déjà un compte ?{" "}
        <Link href={CONNEXION} className={lien}>
          Se connecter
        </Link>
      </p>
      <LienCookies />
    </main>
  );
}
