import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ErreurChargement } from "@/components/erreur-chargement";
import { RondCadenas } from "@/components/espace/elements";
import { AttendreOuverture } from "@/components/espace/garde-personnel";
import { IconePlus } from "@/components/icones";
import { Squelette } from "@/components/squelette";
import { boutonPrincipal } from "@/components/styles";
import { NOUVEAU_DOSSIER } from "@/lib/adresses";
import { NOMBRE_MAX } from "@/lib/documents/filtres";
import { listerDocuments, listerDossiers } from "@/lib/donnees/documents";
import { exigerProfil } from "@/lib/donnees/session";

import { Onglets } from "../onglets";

import { DossiersPersonnels } from "./dossiers-personnels";
import { EspacePersonnel } from "./espace-personnel";

export const metadata: Metadata = { title: "Mon espace personnel" };

export default function PageEspacePersonnel() {
  return (
    <div className="grid gap-5">
      <h1 className="text-h1-phone md:text-h1">Bibliothèque</h1>
      <Onglets
        actif="personnel"
        compteur={
          <Suspense fallback={null}>
            <Compteur />
          </Suspense>
        }
      />
      <Suspense fallback={<Squelette lignes={3} />}>
        <Contenu />
      </Suspense>
    </div>
  );
}

async function Contenu() {
  await exigerProfil();
  return (
    <EspacePersonnel>
      <Dossiers dossiers={await listerDossiers(NOMBRE_MAX)} />
    </EspacePersonnel>
  );
}

const lienAjouter = (
  <Link href={NOUVEAU_DOSSIER} className={boutonPrincipal}>
    <IconePlus />
    Ajouter un dossier client
  </Link>
);

function Dossiers({
  dossiers,
}: {
  dossiers: Awaited<ReturnType<typeof listerDossiers>>;
}) {
  if (dossiers === "VERROUILLE") return <AttendreOuverture />;
  if (!dossiers) return <ErreurChargement quoi="vos dossiers clients" />;

  const { total, documents } = dossiers;
  if (total === 0) {
    return (
      <div className="grid justify-items-center gap-2.5 rounded-lg border border-border bg-surface px-6 py-10 text-center shadow-flat">
        <RondCadenas />
        <h2 className="text-h2">Votre espace est prêt</h2>
        <p className="max-w-[440px] text-text-muted">
          Ajoutez votre premier dossier client : il ne sera visible que par vous.
        </p>
        {lienAjouter}
      </div>
    );
  }
  return (
    <DossiersPersonnels documents={documents} total={total}>
      {lienAjouter}
    </DossiersPersonnels>
  );
}

/** Le nombre de documents partagés ; rien si la base ne répond pas. */
async function Compteur() {
  await exigerProfil();
  const liste = await listerDocuments({
    recherche: "",
    categorie: null,
    lesMiens: false,
    nombre: 0,
  });
  return liste && ` (${liste.total_partages})`;
}
