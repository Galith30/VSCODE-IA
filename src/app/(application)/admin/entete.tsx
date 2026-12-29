import type { Metadata } from "next";
import Link from "next/link";

import { ADMINISTRATION, CATEGORIES, UTILISATEURS } from "@/lib/adresses";
import { lireProfil } from "@/lib/donnees/session";

/** Pour un collaborateur, même le titre de l'onglet est celui d'une page absente. */
export async function titreAdministration(titre: string): Promise<Metadata> {
  const resultat = await lireProfil();
  const permis =
    resultat.etat === "connecte" && resultat.profil.role === "administrateur";
  return { title: permis ? titre : "Page introuvable" };
}

const ONGLETS = [
  { href: ADMINISTRATION, libelle: "Documents partagés" },
  { href: CATEGORIES, libelle: "Catégories" },
  { href: UTILISATEURS, libelle: "Utilisateurs" },
];

type Props = {
  actif: typeof ADMINISTRATION | typeof CATEGORIES | typeof UTILISATEURS;
};

/** À montrer après `exigerAdministrateur`. */
export function EnteteAdministration({ actif }: Props) {
  return (
    <>
      <h1 className="text-h1-phone md:text-h1">Administration</h1>
      <nav
        aria-label="Parties de l'administration"
        className="flex flex-wrap border-b border-border"
      >
        {ONGLETS.map(({ href, libelle }) => (
          <Link
            key={href}
            href={href}
            aria-current={actif === href ? "page" : undefined}
            className="inline-flex min-h-11 items-center border-b-2 border-transparent px-2 text-label text-text-muted hover:text-text aria-[current=page]:border-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary sm:px-3"
          >
            {libelle}
          </Link>
        ))}
      </nav>
    </>
  );
}
