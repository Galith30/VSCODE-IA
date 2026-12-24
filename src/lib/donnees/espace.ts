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

type Refus = { etat: "panne" } | { etat: "session_expiree" };

async function verifierSession(): Promise<Refus | { id: string }> {
  const resultat = await lireProfil();
  if (resultat.etat === "connecte") return { id: resultat.profil.id };
  return { etat: resultat.etat === "panne" ? "panne" : "session_expiree" };
}

async function appeler(
  fonction: "etat_espace" | "verrouiller_espace" | "signaler_activite",
): Promise<ReponseEtat> {
  const session = await verifierSession();
  if (!("id" in session)) return session;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc(fonction);
  if (error) {
    noterEchecBase(fonction, error.code);
    return { etat: "panne" };
  }
  return lireReponseEtat(data);
}

export const lireEspace = () => appeler("etat_espace");
export const verrouillerEspace = () => appeler("verrouiller_espace");
export const signalerActivite = () => appeler("signaler_activite");

async function envoyerCode(
  fonction: "creer_espace" | "ouvrir_espace",
  code: string,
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

  const supabase = await createClient();
  const { data, error } = await supabase.rpc(fonction, { preuve });
  if (error) {
    noterEchecBase(fonction, error.code);
    return { etat: "panne" };
  }
  return lireReponseCode(data);
}

export const creerEspace = (code: string) => envoyerCode("creer_espace", code);
export const ouvrirEspace = (code: string) =>
  envoyerCode("ouvrir_espace", code);
