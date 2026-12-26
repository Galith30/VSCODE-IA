import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LienCookies } from "@/components/cookies";
import { EncadreInfo } from "@/components/encadre";
import { IconeCoche, IconeConstellation } from "@/components/icones";
import { Logo } from "@/components/logo";
import { Squelette } from "@/components/squelette";
import { lien } from "@/components/styles";
import { INSCRIPTION, adresseInterne } from "@/lib/adresses";

import { FormulaireConnexion } from "./formulaire-connexion";

export const metadata: Metadata = { title: "Connexion" };

const MESSAGES: Record<string, string | undefined> = {
  deconnecte: "Vous êtes déconnecté.",
  "mot-de-passe-modifie":
    "Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe.",
  "session-expiree": "Votre session a expiré. Reconnectez-vous.",
};

const PROMESSES = [
  "Des documents classés et partagés",
  "Vos dossiers protégés",
  "Toute la documentation au même endroit",
];

type Parametres = PageProps<"/connexion">["searchParams"];

export default function PageConnexion({
  searchParams,
}: PageProps<"/connexion">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="flex justify-center px-4 py-10 md:px-6 lg:items-center">
        <div className="grid w-full max-w-[420px] content-start gap-6">
          <Logo />
          <div className="grid gap-1">
            <h1 className="text-h1-phone md:text-h1">Se connecter</h1>
            <p className="text-text-muted">
              La mémoire de NexaWorks, au même endroit.
            </p>
          </div>
          <Suspense fallback={<Squelette lignes={3} />}>
            <Contenu searchParams={searchParams} />
          </Suspense>
          <p>
            Pas encore de compte ?{" "}
            <Link href={INSCRIPTION} className={lien}>
              Créer un compte
            </Link>
          </p>
          <LienCookies />
        </div>
      </main>
      <aside
        aria-label="Présentation"
        className="hidden place-content-center justify-items-center gap-8 border-l border-border bg-ai-soft p-8 lg:grid"
      >
        <IconeConstellation className="size-48 text-primary" />
        <ul className="grid gap-3">
          {PROMESSES.map((promesse) => (
            <li key={promesse} className="flex items-center gap-2.5">
              <IconeCoche className="size-[18px] text-primary" />
              {promesse}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

async function Contenu({ searchParams }: { searchParams: Parametres }) {
  const { message, retour } = await searchParams;
  const information =
    typeof message === "string" && Object.hasOwn(MESSAGES, message)
      ? MESSAGES[message]
      : undefined;

  return (
    <>
      {information && <EncadreInfo>{information}</EncadreInfo>}
      <FormulaireConnexion retour={adresseInterne(retour)} />
    </>
  );
}
