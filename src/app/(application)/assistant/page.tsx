import type { Metadata } from "next";
import { Suspense } from "react";

import { Squelette } from "@/components/squelette";
import { exigerProfil } from "@/lib/donnees/session";

import { Assistant } from "./assistant";

export const metadata: Metadata = { title: "Assistant IA" };

export default function PageAssistant() {
  return (
    <Suspense fallback={<Squelette lignes={3} />}>
      <Protegee />
    </Suspense>
  );
}

async function Protegee() {
  await exigerProfil();
  return <Assistant />;
}
