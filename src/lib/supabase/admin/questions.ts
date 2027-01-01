import "server-only";

import { z } from "zod";

import {
  EMBEDDINGS,
  PLAFOND_PAR_JOUR,
  QUESTIONS_PAR_JOUR,
  REDACTION,
} from "@/lib/ia/reglages";

import { appeler } from "./appeler";

// Compter les questions et leur coût (migration 0015). La clé secrète ne sert ici à rien
// d'autre : elle ne peut ni lire, ni écrire une conversation.

const schemaQuestion = z.discriminatedUnion("etat", [
  z.object({ etat: z.literal("reserve"), question: z.string(), appel: z.string() }),
  z.object({ etat: z.enum(["limite", "plafond", "occupe"]) }),
]);
const schemaRedaction = z.discriminatedUnion("etat", [
  z.object({ etat: z.literal("reserve"), appel: z.string() }),
  z.object({ etat: z.enum(["plafond", "occupe", "terminee"]) }),
]);

type Reserve = { tokens: number; cout: number };

/**
 * Avant tout envoi : compte la question, et réserve sa transformation en nombres. Refusée
 * tout de suite s'il n'y a plus de place pour la rédaction.
 */
export const reserverQuestion = (personne: string, { tokens, cout }: Reserve) =>
  appeler(
    "reserver_question_ia",
    {
      p_personne: personne,
      p_limite: QUESTIONS_PAR_JOUR,
      p_tokens: tokens,
      p_cout: cout,
      p_plafond: PLAFOND_PAR_JOUR,
      p_demandes_par_minute: EMBEDDINGS.demandesParMinute,
      p_tokens_par_minute: EMBEDDINGS.tokensParMinute,
      p_demandes_par_jour: EMBEDDINGS.demandesParJour,
      p_redactions_par_minute: REDACTION.demandesParMinute,
      p_redactions_par_jour: REDACTION.demandesParJour,
    },
    schemaQuestion,
  );

export const reserverRedaction = (question: string, { tokens, cout }: Reserve) =>
  appeler(
    "reserver_redaction_ia",
    {
      p_question: question,
      p_tokens: tokens,
      p_cout: cout,
      p_plafond: PLAFOND_PAR_JOUR,
      p_demandes_par_minute: REDACTION.demandesParMinute,
      p_tokens_par_minute: REDACTION.tokensParMinute,
      p_demandes_par_jour: REDACTION.demandesParJour,
    },
    schemaRedaction,
  );

/** Une rédaction envoyée. Sans `tokens` ni `cout`, sa réserve reste comptée. */
export type RedactionEnvoyee = {
  appel: string;
  tokens: number | null;
  cout: number | null;
};

/** `reussie` : la question compte dans la limite du jour. */
export const terminerQuestion = (
  question: string,
  reussie: boolean,
  redaction: RedactionEnvoyee | null,
) =>
  appeler(
    "terminer_question_ia",
    {
      p_question: question,
      p_reussie: reussie,
      p_redaction: redaction?.appel ?? null,
      p_tokens: redaction?.tokens ?? null,
      p_cout: redaction?.cout ?? null,
    },
    z.null(),
  );
