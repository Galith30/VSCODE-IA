import { EncadreInfo } from "@/components/encadre";
import type { ModeRecherche } from "@/lib/donnees/documents";

/** À la suite du nombre de résultats, seulement si l'IA les a classés. */
export const classement = (mode?: ModeRecherche) =>
  mode === "sens" ? " — classés par pertinence" : "";

/** Quoi essayer quand rien n'est trouvé. */
export const conseil = (mode?: ModeRecherche) =>
  mode === "sens" ? "Essayez avec d'autres mots." : "Essayez un autre mot, ou moins de mots.";

/** L'IA ne répond pas, ou une limite du jour est atteinte. */
export function MessageSecours({ mode }: { mode?: ModeRecherche }) {
  if (mode !== "secours") return null;
  return (
    <EncadreInfo>
      La recherche par le sens est indisponible pour le moment. Voici les documents qui
      contiennent vos mots exacts.
    </EncadreInfo>
  );
}
