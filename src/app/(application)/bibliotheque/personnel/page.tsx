import type { Metadata } from "next";
import { Suspense } from "react";

import { Squelette } from "@/components/squelette";
import { listerDocuments } from "@/lib/donnees/documents";
import { exigerProfil } from "@/lib/donnees/session";

import { Onglets } from "../onglets";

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
  return <EspacePersonnel />;
}

/** Le nombre de documents partagés ; rien si la base ne répond pas. */
async function Compteur() {
  await exigerProfil();
  const liste = await listerDocuments({
    categorie: null,
    lesMiens: false,
    nombre: 0,
  });
  return liste && ` (${liste.total_partages})`;
}
