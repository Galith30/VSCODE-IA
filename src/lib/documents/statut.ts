import { z } from "zod";

/** Vide : le document n'a jamais été présenté à l'IA (story 4.3). */
export const schemaStatut = z.object({
  statut: z.enum(["en_preparation", "pret", "erreur"]),
  raison: z
    .enum([
      "ia_indisponible",
      "trop_de_demandes",
      // Laquelle n'est pas dit : tous lisent la raison d'un document partagé.
      "limite",
      "espace_verrouille",
      "interrompue",
    ])
    .nullable(),
});
export type Statut = z.infer<typeof schemaStatut>;
/** Par numéro de document. Un document sans statut, ou invisible, n'y est pas. */
export type Statuts = Record<string, Statut>;

/** Ce que reçoit l'écran qui suit une préparation. */
export type ReponseStatuts =
  | { etat: "lus"; statuts: Statuts }
  | { etat: "session_expiree" | "panne" };

/** Au plus, dans une demande de suivi. */
export const SUIVIS_MAX = 100;
