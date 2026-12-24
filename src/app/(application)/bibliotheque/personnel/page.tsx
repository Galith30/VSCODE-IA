import type { Metadata } from "next";
import { Suspense } from "react";

import { Squelette } from "@/components/squelette";
import { exigerProfil } from "@/lib/donnees/session";

import { EspacePersonnel } from "./espace-personnel";

export const metadata: Metadata = { title: "Mon espace personnel" };

export default function PageEspacePersonnel() {
  return (
    <div className="grid gap-5">
      <h1 className="text-h1-phone md:text-h1">Mon espace personnel</h1>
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
