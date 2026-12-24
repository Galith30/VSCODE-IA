"use server";

import { fermerSession } from "@/lib/donnees/comptes";
import {
  creerEspace,
  lireEspace,
  ouvrirEspace,
  signalerActivite,
  verrouillerEspace,
} from "@/lib/donnees/espace";
import { estUnCode } from "@/lib/espace/code";
import type { ReponseCode, ReponseEtat } from "@/lib/espace/etat";

/** Rend `false` si la session n'a pas pu être fermée. */
export async function deconnecter(): Promise<boolean> {
  return fermerSession();
}

// L'espace personnel. Une action peut être appelée sans passer par l'écran : les
// valeurs reçues sont revérifiées, et la session l'est dans chaque fonction.

export async function lireMonEspace(): Promise<ReponseEtat> {
  return lireEspace();
}

export async function creerMonEspace(
  code: unknown,
  confirmation: unknown,
  compris: unknown,
): Promise<ReponseCode> {
  if (!estUnCode(code) || code !== confirmation || compris !== true) {
    return { etat: "panne" };
  }
  return creerEspace(code);
}

export async function ouvrirMonEspace(code: unknown): Promise<ReponseCode> {
  return estUnCode(code) ? ouvrirEspace(code) : { etat: "panne" };
}

export async function verrouillerMonEspace(): Promise<ReponseEtat> {
  return verrouillerEspace();
}

export async function signalerMonActivite(): Promise<ReponseEtat> {
  return signalerActivite();
}
