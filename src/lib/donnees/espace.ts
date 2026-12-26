import "server-only";

import { calculerPreuve } from "@/lib/espace/preuve";
import {
  lireReponseCode,
  lireReponseEtat,
  type ReponseCode,
  type ReponseEtat,
} from "@/lib/espace/etat";
import { createClient } from "@/lib/supabase/server";

import { noterEchecBase } from "./journal";
import { lireProfil } from "./session";

// Chaque fonction utilise la session de la personne connectée, jamais la clé
// secrète. C'est la base qui retrouve son espace et applique les règles.
//
// `signal` : le navigateur a abandonné la demande. On s'arrête, pour qu'une
// ancienne demande ne referme pas un espace rouvert depuis.

type Refus = { etat: "panne" } | { etat: "session_expiree" };

async function verifierSession(): Promise<Refus | { id: string }> {
  const resultat = await lireProfil();
  if (resultat.etat === "connecte") return { id: resultat.profil.id };
  return { etat: resultat.etat === "panne" ? "panne" : "session_expiree" };
}

async function appeler(
  fonction: "etat_espace" | "verrouiller_espace" | "signaler_activite",
  signal?: AbortSignal,
): Promise<ReponseEtat> {
  const session = await verifierSession();
  if (!("id" in session)) return session;
  if (signal?.aborted) return { etat: "panne" };

  const supabase = await createClient(signal);
  const { data, error } = await supabase.rpc(fonction);
  if (error) {
    noterEchecBase(fonction, error.code);
    return { etat: "panne" };
  }
  return lireReponseEtat(data);
}

export const lireEspace = (signal?: AbortSignal) =>
  appeler("etat_espace", signal);
export const verrouillerEspace = (signal?: AbortSignal) =>
  appeler("verrouiller_espace", signal);
export const signalerActivite = (signal?: AbortSignal) =>
  appeler("signaler_activite", signal);

async function envoyerCode(
  fonction: "creer_espace" | "ouvrir_espace",
  code: string,
  signal?: AbortSignal,
): Promise<ReponseCode> {
  const session = await verifierSession();
  if (!("id" in session)) return session;

  let preuve: string;
  try {
    preuve = calculerPreuve(session.id, code);
  } catch (erreur) {
    // Un oubli de réglage : le message ne contient ni le code, ni le secret.
    console.error((erreur as Error).message);
    return { etat: "panne" };
  }

  if (signal?.aborted) return { etat: "panne" };
  const supabase = await createClient(signal);
  if (fonction === "ouvrir_espace") {
    // Fermé d'abord : si la base répond ensuite « ouvert », c'est que le code
    // est juste, et non que l'espace était resté ouvert dans cette session.
    const { error: nonFerme } = await supabase.rpc("verrouiller_espace");
    if (nonFerme) {
      noterEchecBase("verrouiller_espace", nonFerme.code);
      return { etat: "panne" };
    }
    if (signal?.aborted) return { etat: "panne" };
  }
  const { data, error } = await supabase.rpc(fonction, { preuve });
  if (error) {
    noterEchecBase(fonction, error.code);
    return { etat: "panne" };
  }
  return lireReponseCode(data);
}

export const creerEspace = (code: string, signal?: AbortSignal) =>
  envoyerCode("creer_espace", code, signal);
export const ouvrirEspace = (code: string, signal?: AbortSignal) =>
  envoyerCode("ouvrir_espace", code, signal);
