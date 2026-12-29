import { adresseConnexion } from "@/lib/adresses";
import { ouvrirPage } from "@/lib/ouvrir-page";

/** La session est finie : la connexion, puis le retour à la page affichée. */
export function demanderConnexion(): Promise<never> {
  const { pathname, search } = window.location;
  return ouvrirPage(
    adresseConnexion({ message: "session-expiree", retour: pathname + search }),
  );
}
