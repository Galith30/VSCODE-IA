import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Squelette } from "@/components/squelette";
import { exigerProfil } from "@/lib/donnees/session";

export const metadata: Metadata = { title: "Page introuvable" };

/** Reçoit toutes les adresses inconnues, pour garder le menu autour du message. */
export default function PageInconnue() {
  return (
    <Suspense fallback={<Squelette lignes={2} />}>
      <Introuvable />
    </Suspense>
  );
}

async function Introuvable() {
  await exigerProfil();
  return notFound();
}
