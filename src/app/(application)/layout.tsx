import { Suspense } from "react";

import {
  CadreApplication,
  LienAdministration,
} from "@/components/cadre-application";
import {
  FournisseurEspace,
  InitialiserEspace,
} from "@/components/espace/contexte-espace";
import { SurveillanceConnexion } from "@/components/surveillance-connexion";
import { initiales, libelleRole } from "@/lib/comptes/profil";
import { lireEspace } from "@/lib/donnees/espace";
import { lireProfil } from "@/lib/donnees/session";

export default function LayoutApplication({ children }: LayoutProps<"/">) {
  return (
    <FournisseurEspace>
      <Suspense fallback={null}>
        <EtatInitial />
      </Suspense>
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
        administration={
          <Suspense fallback={null}>
            <Administration />
          </Suspense>
        }
      >
        {children}
      </CadreApplication>
      <SurveillanceConnexion />
    </FournisseurEspace>
  );
}

/** L'état de l'espace personnel, pour le coffre du menu. */
async function EtatInitial() {
  const reponse = await lireEspace();
  // La page redirige déjà un visiteur vers la connexion.
  if (reponse.etat === "session_expiree") return null;
  return <InitialiserEspace reponse={reponse} />;
}

/** Le lien n'est envoyé qu'à l'administrateur : il est absent, pas caché. */
async function Administration() {
  const resultat = await lireProfil();
  const permis =
    resultat.etat === "connecte" && resultat.profil.role === "administrateur";
  return permis ? <LienAdministration /> : null;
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
