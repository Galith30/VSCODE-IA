import { z } from "zod";

/** Dans l'ordre du filtre de l'administration. */
export const STATUTS = ["a_preparer", "en_preparation", "pret", "erreur"] as const;

export const schemaStatut = z.object({
  /** « a_preparer » : jamais présenté à l'IA. La base garde alors un statut vide. */
  statut: z.enum(STATUTS),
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
export const A_PREPARER: Statut = { statut: "a_preparer", raison: null };
/** « En préparation » s'écrit pareil partout. */
export const NOMS_STATUTS: Record<Statut["statut"], string> = {
  a_preparer: "À préparer",
  en_preparation: "En préparation",
  pret: "Prêt",
  erreur: "Erreur",
};
/** Par numéro de document. Un document sans statut, ou invisible, n'y est pas. */
export type Statuts = Record<string, Statut>;

/** Ce que reçoit l'écran qui suit une préparation. */
export type ReponseStatuts =
  | { etat: "lus"; statuts: Statuts }
  | { etat: "session_expiree" | "panne" };

/** Au plus, dans une demande de suivi. */
export const SUIVIS_MAX = 100;
