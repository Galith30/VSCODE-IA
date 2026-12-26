"use server";

import { fermerSession } from "@/lib/donnees/comptes";

/** Rend `false` si la session n'a pas pu être fermée. */
export async function deconnecter(): Promise<boolean> {
  return fermerSession();
}
