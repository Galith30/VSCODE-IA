"use client";

import { useId, useState } from "react";

import { styleCase, useSaisiePrecoce } from "@/components/champ";
import { IconeFermer, IconeLoupe, IconeRoue } from "@/components/icones";
import {
  LONGUEUR_MAX_RECHERCHE,
  nettoyerRecherche,
} from "@/lib/documents/filtres";

type Props = {
  /** Le nom du champ, pour les lecteurs d'écran. */
  libelle: string;
  /** Les mots cherchés en ce moment. */
  valeur: string;
  enCours: boolean;
  /** Avec l'IA : on peut écrire une phrase. */
  parLeSens?: boolean;
  onChercher: (recherche: string) => void;
};

const bouton =
  "grid size-11 shrink-0 place-items-center rounded-md text-text-muted hover:bg-background hover:text-text md:size-9";

/** La recherche part avec Entrée ou la loupe, pas à chaque lettre. */
export function ChampRecherche({
  libelle,
  valeur,
  enCours,
  parLeSens,
  onChercher,
}: Props) {
  const id = useId();
  const [saisie, setSaisie] = useState(valeur);
  const [envoyee, setEnvoyee] = useState(valeur);
  const [precedente, setPrecedente] = useState(valeur);
  const element = useSaisiePrecoce<HTMLInputElement>(saisie, setSaisie);

  // Changée ailleurs (« Effacer les filtres », la flèche Retour) : le champ suit. Mais
  // l'arrivée des résultats ne remplace pas ce que la personne tape déjà.
  if (valeur !== precedente) {
    setPrecedente(valeur);
    if (valeur !== envoyee) {
      setSaisie(valeur);
      setEnvoyee(valeur);
    }
  }

  const chercher = (texte: string) => {
    const recherche = nettoyerRecherche(texte);
    setSaisie(recherche);
    setEnvoyee(recherche);
    if (recherche || valeur) onChercher(recherche);
  };

  return (
    <form
      role="search"
      onSubmit={(evenement) => {
        evenement.preventDefault();
        chercher(saisie);
      }}
      className="relative"
    >
      <label htmlFor={id} className="sr-only">
        {libelle}
      </label>
      <input
        ref={element}
        id={id}
        value={saisie}
        onChange={(evenement) => setSaisie(evenement.target.value)}
        maxLength={LONGUEUR_MAX_RECHERCHE}
        placeholder={parLeSens ? "Rechercher par le sens…" : "Rechercher un mot…"}
        autoComplete="off"
        enterKeyHint="search"
        className={`${styleCase} min-h-11 pr-23 pl-3 placeholder:text-text-muted md:min-h-10`}
      />
      <div className="absolute inset-y-0 right-0.5 flex items-center">
        {saisie && (
          <button
            type="button"
            onClick={() => {
              // Le bouton disparaît : le clavier revient dans le champ.
              element.current?.focus();
              chercher("");
            }}
            className={bouton}
          >
            <IconeFermer />
            <span className="sr-only">Effacer la recherche</span>
          </button>
        )}
        <button type="submit" className={bouton}>
          {enCours ? <IconeRoue /> : <IconeLoupe />}
          <span className="sr-only">Rechercher</span>
        </button>
      </div>
    </form>
  );
}
