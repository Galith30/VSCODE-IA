import Link from "next/link";

import { ACCUEIL } from "@/lib/adresses";

import { boutonPrincipal } from "./styles";

/** Le même message pour une adresse absente et pour une adresse interdite. */
export function PageIntrouvable() {
  return (
    <div className="grid justify-items-start gap-4">
      <h1 className="text-h1-phone md:text-h1">Page introuvable</h1>
      <p>Ce contenu n&apos;existe pas ou ne vous est pas accessible.</p>
      <Link href={ACCUEIL} className={boutonPrincipal}>
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
