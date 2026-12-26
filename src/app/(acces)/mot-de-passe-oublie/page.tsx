import type { Metadata } from "next";
import Link from "next/link";

import { LienCookies } from "@/components/cookies";
import { Logo } from "@/components/logo";
import { lien } from "@/components/styles";
import { CONNEXION } from "@/lib/adresses";

import { FormulaireDemande } from "./formulaire-demande";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function PageMotDePasseOublie() {
  return (
    <main className="mx-auto grid w-full max-w-[452px] gap-6 px-4 py-10">
      <Logo />
      <div className="grid gap-1">
        <h1 className="text-h1-phone md:text-h1">Mot de passe oublié</h1>
        <p className="text-text-muted">
          Recevez un lien par e-mail pour en choisir un nouveau.
        </p>
      </div>
      <FormulaireDemande />
      <p>
        <Link href={CONNEXION} className={lien}>
          Retour à la connexion
        </Link>
      </p>
      <LienCookies />
    </main>
  );
}
