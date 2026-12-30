import "server-only";

import { z } from "zod";

import { noterEchecBase } from "@/lib/donnees/journal";
import {
  EMBEDDINGS,
  PLAFOND_PAR_JOUR,
  PREPARATIONS_PAR_JOUR,
  RECHERCHES_PAR_JOUR,
} from "@/lib/ia/reglages";

import { creerClientAdmin } from "./client";

// Les six seuls usages de la clé secrète. La base revérifie à chaque fois les droits de
// la personne, et l'ouverture de son espace pour un dossier personnel.

/** Pour qui le serveur travaille : la personne et sa session, vérifiées par Supabase. */
export type Demandeur = { personne: string; session: string };
export type RaisonEchec =
  | "ia_indisponible"
  | "trop_de_demandes"
  | "limite"
  | "espace_verrouille";
export type Passage = { texte: string; vecteur: number[] };

const schemaDebut = z.discriminatedUnion("etat", [
  z.object({ etat: z.literal("commencee"), preparation: z.string() }),
  z.object({ etat: z.enum(["deja", "limite", "verrouille", "introuvable"]) }),
]);
const schemaReserve = z.discriminatedUnion("etat", [
  z.object({ etat: z.literal("reserve"), appel: z.string() }),
  z.object({ etat: z.literal("attendre"), secondes: z.number() }),
  z.object({ etat: z.enum(["limite", "verrouille", "depassee"]) }),
]);
const schemaRecherche = z.discriminatedUnion("etat", [
  z.object({ etat: z.literal("reserve"), appel: z.string() }),
  z.object({ etat: z.enum(["limite", "occupe", "verrouille"]) }),
]);
const schemaFin = z.enum(["enregistree", "depassee", "verrouille"]);

/** Rend `null` en cas d'échec, déjà noté dans le journal. */
async function appeler<S extends z.ZodType>(
  fonction: string,
  parametres: object,
  schema: S,
): Promise<z.infer<S> | null> {
  try {
    const supabase = creerClientAdmin();
    if (!supabase) {
      noterEchecBase(`${fonction}, sans SUPABASE_SECRET_KEY,`, null);
      return null;
    }
    const { data, error } = await supabase.rpc(fonction, parametres);
    if (!error) return schema.safeParse(data).data ?? null;
    noterEchecBase(fonction, error.code);
  } catch {
    noterEchecBase(fonction, null);
  }
  return null;
}

/** `relance` : la personne a cliqué sur « Réessayer ». */
export const commencerPreparation = (
  document: string,
  { personne, session }: Demandeur,
  relance: boolean,
) =>
  appeler(
    "commencer_preparation",
    {
      p_document: document,
      p_personne: personne,
      p_session: session,
      p_limite: PREPARATIONS_PAR_JOUR,
      p_relance: relance,
    },
    schemaDebut,
  );

export const reserverAppel = (
  preparation: string,
  { personne, session }: Demandeur,
  { demandes, tokens, cout }: { demandes: number; tokens: number; cout: number },
) =>
  appeler(
    "reserver_appel_ia",
    {
      p_preparation: preparation,
      p_personne: personne,
      p_session: session,
      p_demandes: demandes,
      p_tokens: tokens,
      p_cout: cout,
      p_plafond: PLAFOND_PAR_JOUR,
      p_demandes_par_minute: EMBEDDINGS.demandesParMinute,
      p_tokens_par_minute: EMBEDDINGS.tokensParMinute,
      p_demandes_par_jour: EMBEDDINGS.demandesParJour,
    },
    schemaReserve,
  );

/** Avant d'envoyer des mots cherchés. `personnel` : l'espace doit être ouvert. */
export const reserverRecherche = (
  { personne, session }: Demandeur,
  personnel: boolean,
  { tokens, cout }: { tokens: number; cout: number },
) =>
  appeler(
    "reserver_recherche_ia",
    {
      p_personne: personne,
      p_session: session,
      p_personnel: personnel,
      p_limite: RECHERCHES_PAR_JOUR,
      p_tokens: tokens,
      p_cout: cout,
      p_plafond: PLAFOND_PAR_JOUR,
      p_demandes_par_minute: EMBEDDINGS.demandesParMinute,
      p_tokens_par_minute: EMBEDDINGS.tokensParMinute,
      p_demandes_par_jour: EMBEDDINGS.demandesParJour,
    },
    schemaRecherche,
  );

/** Sans `tokens` ni `cout`, la réserve reste comptée. */
export const solderAppel = (
  appel: string,
  reussi: boolean,
  tokens: number | null,
  cout: number | null,
) =>
  appeler(
    "solder_appel_ia",
    { p_appel: appel, p_reussi: reussi, p_tokens: tokens, p_cout: cout },
    z.null(),
  );

export const enregistrerPreparation = (
  preparation: string,
  { personne, session }: Demandeur,
  passages: Passage[],
) =>
  appeler(
    "enregistrer_preparation",
    {
      p_preparation: preparation,
      p_personne: personne,
      p_session: session,
      p_passages: passages,
    },
    schemaFin,
  );

export const echouerPreparation = (preparation: string, raison: RaisonEchec) =>
  appeler(
    "echouer_preparation",
    { p_preparation: preparation, p_raison: raison },
    z.null(),
  );
