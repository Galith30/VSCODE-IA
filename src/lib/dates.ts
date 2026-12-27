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

const JOUR_SANS_ANNEE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});
const HEURE = new Intl.DateTimeFormat("fr-FR", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});
/** « 2026-12-26 », pour comparer deux jours. */
const JOUR_COMPARABLE = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Paris",
});

/** « aujourd'hui à 14 h 32 », « hier », « 12 déc. », puis avec l'année. */
export function formaterMoment(date: string, maintenant = new Date()): string {
  const moment = new Date(date);
  const jour = JOUR_COMPARABLE.format(moment);
  const aujourdhui = JOUR_COMPARABLE.format(maintenant);
  if (jour === aujourdhui) {
    return `aujourd'hui à ${HEURE.format(moment).replace(":", " h ")}`;
  }
  const hier = new Date(`${aujourdhui}T00:00:00Z`);
  hier.setUTCDate(hier.getUTCDate() - 1);
  if (jour === hier.toISOString().slice(0, 10)) return "hier";
  return jour.slice(0, 4) === aujourdhui.slice(0, 4)
    ? JOUR_SANS_ANNEE.format(moment)
    : JOUR.format(moment);
}
