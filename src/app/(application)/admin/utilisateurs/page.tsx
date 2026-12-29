import { Suspense } from "react";

import { ErreurChargement } from "@/components/erreur-chargement";
import { Squelette } from "@/components/squelette";
import { UTILISATEURS } from "@/lib/adresses";
import { libelleRole } from "@/lib/comptes/profil";
import { formaterJour } from "@/lib/dates";
import { exigerAdministrateur } from "@/lib/donnees/session";
import { listerUtilisateurs } from "@/lib/donnees/utilisateurs";

import { EnteteAdministration, titreAdministration } from "../entete";

export const generateMetadata = () => titreAdministration("Utilisateurs");

export default function PageUtilisateurs() {
  return (
    <Suspense fallback={<Squelette lignes={2} />}>
      <Administration />
    </Suspense>
  );
}

async function Administration() {
  await exigerAdministrateur();

  return (
    <div className="grid gap-5">
      <EnteteAdministration actif={UTILISATEURS} />
      <section aria-labelledby="utilisateurs" className="grid gap-3">
        <h2 id="utilisateurs" className="sr-only">
          Utilisateurs
        </h2>
        <Suspense fallback={<SqueletteUtilisateurs />}>
          <Utilisateurs />
        </Suspense>
      </section>
    </div>
  );
}

const carte = "rounded-lg border border-border bg-surface shadow-flat";
const cellule = "px-4 py-3 text-left";

/** Lecture seule. Rien sur les espaces personnels, pas même un nombre (INV-12). */
async function Utilisateurs() {
  const utilisateurs = await listerUtilisateurs();
  if (!utilisateurs) return <ErreurChargement quoi="les utilisateurs" />;

  const lignes = utilisateurs.map(({ id, nom, email, role, inscrit_le }) => ({
    id,
    nom,
    email,
    role: libelleRole(role),
    inscription: inscrit_le ? formaterJour(inscrit_le) : "—",
  }));

  return (
    <>
      <p className="text-text-muted">
        {lignes.length} compte{lignes.length > 1 ? "s" : ""}
      </p>
      <div className={`${carte} hidden overflow-hidden md:block`}>
        <table aria-labelledby="utilisateurs" className="w-full">
          <thead className="border-b border-border bg-surface-sunken text-label">
            <tr>
              <th scope="col" className={cellule}>Nom</th>
              <th scope="col" className={cellule}>E-mail</th>
              <th scope="col" className={cellule}>Rôle</th>
              <th scope="col" className={cellule}>Inscription</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {lignes.map((ligne) => (
              <tr key={ligne.id}>
                <th scope="row" className={`${cellule} font-medium wrap-anywhere`}>
                  {ligne.nom}
                </th>
                <td className={`${cellule} wrap-anywhere`}>{ligne.email}</td>
                <td className={cellule}>{ligne.role}</td>
                <td className={`${cellule} whitespace-nowrap`}>
                  {ligne.inscription}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-3 md:hidden">
        {lignes.map((ligne) => (
          <li key={ligne.id} className={`${carte} grid gap-0.5 p-4`}>
            <span className="font-medium wrap-anywhere">{ligne.nom}</span>
            <span className="wrap-anywhere">{ligne.email}</span>
            <span className="text-small text-text-muted">
              {ligne.role} · Inscription : {ligne.inscription}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function SqueletteUtilisateurs() {
  return (
    <div role="status" className={`${carte} grid gap-3 p-4`}>
      <span className="sr-only">Chargement…</span>
      {[1, 2, 3, 4].map((ligne) => (
        <div key={ligne} className="h-8 animate-skeleton rounded-sm bg-skeleton" />
      ))}
    </div>
  );
}
