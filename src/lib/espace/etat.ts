import { z } from "zod";

/** Durée d'ouverture sans activité. C'est la base qui compte (INV-25). */
export const DUREE_OUVERTURE = 15 * 60;
/** L'avertissement s'affiche quand il reste une minute. */
export const DELAI_AVERTISSEMENT = 60;

/**
 * Ce que répond la base sur l'espace de la personne connectée. Les durées sont
 * des secondes restantes, et non une heure : l'horloge de l'appareil peut être
 * mal réglée.
 */
const schemaEtat = z.discriminatedUnion("etat", [
  z.object({ etat: z.literal("a_creer") }),
  z.object({ etat: z.literal("verrouille") }),
  z.object({ etat: z.literal("bloque"), secondes: z.number() }),
  z.object({ etat: z.literal("ouvert"), secondes: z.number() }),
]);
/** Les réponses propres à l'envoi d'un code : elles ne changent pas l'espace. */
const schemaRefusCode = z.discriminatedUnion("etat", [
  z.object({ etat: z.literal("code_faux"), essais_restants: z.number() }),
  z.object({ etat: z.literal("existe_deja") }),
]);

export type EtatEspace = z.infer<typeof schemaEtat>;
type RefusCode = z.infer<typeof schemaRefusCode>;
type Panne = { etat: "panne" };

export type ReponseEtat = EtatEspace | Panne | { etat: "session_expiree" };
export type ReponseCode = ReponseEtat | RefusCode;

/** Une réponse inattendue est une panne : elle n'ouvre jamais rien. */
export function lireReponseEtat(donnees: unknown): EtatEspace | Panne {
  const resultat = schemaEtat.safeParse(donnees);
  return resultat.success ? resultat.data : { etat: "panne" };
}

export function lireReponseCode(
  donnees: unknown,
): EtatEspace | Panne | RefusCode {
  const resultat = schemaRefusCode.safeParse(donnees);
  return resultat.success ? resultat.data : lireReponseEtat(donnees);
}

// Les règles d'affichage du minuteur. L'écran masque à temps, la base décide.

/** Ce que l'écran montre après une réponse de la base. */
export function lireAffichage(reponse: EtatEspace) {
  const secondes = "secondes" in reponse ? reponse.secondes : 0;
  const etat =
    reponse.etat === "ouvert" && secondes <= 0 ? "verrouille" : reponse.etat;
  return {
    etat,
    secondes,
    avertir: etat === "ouvert" && secondes <= DELAI_AVERTISSEMENT,
  } as const;
}

/** Les heures sont en millisecondes, le résultat en secondes. */
export function secondesRestantes(echeance: number, maintenant: number) {
  return Math.max(0, Math.ceil((echeance - maintenant) / 1000));
}

/** À chaque seconde : masquer, avertir, ou seulement continuer à compter. */
export function suiteDuMinuteur(
  etat: "ouvert" | "bloque",
  reste: number,
): "fin" | "avertir" | "continuer" {
  if (reste === 0) return "fin";
  if (etat === "ouvert" && reste <= DELAI_AVERTISSEMENT) return "avertir";
  return "continuer";
}

/** Un signal d'activité au plus par minute, et jamais après l'échéance. */
export function doitSignaler(
  maintenant: number,
  dernierSignal: number,
  echeance: number,
): boolean {
  return maintenant - dernierSignal >= 60_000 && maintenant < echeance;
}

/**
 * Sans réponse à « Verrouiller », l'espace reste masqué, mais la base le croit
 * ouvert jusqu'à l'échéance : il faut redemander jusque-là.
 */
export function doitRedemander(echeance: number, maintenant: number) {
  return maintenant < echeance;
}

/** 899 secondes donne « 14:59 ». */
export function formaterRebours(secondes: number): string {
  const deuxChiffres = (nombre: number) => String(nombre).padStart(2, "0");
  return `${deuxChiffres(Math.floor(secondes / 60))}:${deuxChiffres(secondes % 60)}`;
}
