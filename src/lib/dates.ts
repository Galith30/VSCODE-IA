const JOUR = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Paris",
});

/** « 23 déc. 2026 », à l'heure de Paris. */
export function formaterJour(date: string): string {
  return JOUR.format(new Date(date));
}
