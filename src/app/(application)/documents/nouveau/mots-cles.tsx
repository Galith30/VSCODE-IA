"use client";

import { useContext, useRef, useState } from "react";

import { CadreChamp, styleCase, useLiens } from "@/components/champ";
import { SignalerSaisie } from "@/components/champs-modifies";
import { IconeFermer } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { NOMBRE_MAX_MOTS_CLES, ajouterMotCle } from "@/lib/documents/saisie";

const ID = "document-motsCles";

type Props = {
  libelle: string;
  mots: string[];
  onMots: (mots: string[]) => void;
  /** Le mot en train d'être tapé. */
  saisie: string;
  onSaisie: (saisie: string) => void;
  erreur?: string;
};

/** On tape un mot puis Entrée : il devient une étiquette, qu'on peut retirer. */
export function MotsCles({
  libelle,
  mots,
  onMots,
  saisie,
  onSaisie,
  erreur: recue,
}: Props) {
  const champ = useRef<HTMLInputElement>(null);
  const [refus, setRefus] = useState<string>();
  const aide = `${NOMBRE_MAX_MOTS_CLES} au maximum. Tapez un mot puis Entrée.`;
  const { erreur: erreurEnvoi } = useLiens({
    id: ID,
    name: "motsCles",
    erreur: recue,
  });
  const erreur = refus ?? erreurEnvoi;

  // Un clic sur un bouton n'est pas une saisie : le formulaire doit apprendre que
  // le champ a changé, pour effacer son erreur et la ligne du résumé.
  const signalerSaisie = useContext(SignalerSaisie);
  const signaler = () => signalerSaisie("motsCles");

  const ajouter = () => {
    const resultat = ajouterMotCle(mots, saisie);
    setRefus(resultat.erreur);
    if (resultat.mots) {
      onMots(resultat.mots);
      onSaisie("");
      signaler();
    }
    champ.current?.focus();
  };

  return (
    <CadreChamp id={ID} libelle={libelle} erreur={erreur} aide={aide}>
      <div className="flex gap-2">
        <input
          id={ID}
          name="motsCles"
          aria-invalid={erreur ? true : undefined}
          aria-describedby={`${erreur ? `${ID}-erreur ` : ""}${ID}-aide`}
          ref={champ}
          type="text"
          autoComplete="off"
          enterKeyHint="done"
          value={saisie}
          onChange={(evenement) => {
            onSaisie(evenement.target.value);
            setRefus(undefined);
          }}
          onKeyDown={(evenement) => {
            // Entrée ajoute le mot, et n'envoie pas le formulaire.
            if (evenement.key !== "Enter" || evenement.nativeEvent.isComposing) {
              return;
            }
            evenement.preventDefault();
            ajouter();
          }}
          className={`${styleCase} min-h-11 min-w-0 flex-1 px-3 md:min-h-10`}
        />
        <button type="button" onClick={ajouter} className={boutonSecondaire}>
          Ajouter
          <span className="sr-only"> ce mot-clé</span>
        </button>
      </div>
      {mots.length > 0 && (
        <ul aria-label="Mots-clés choisis" className="flex flex-wrap gap-2">
          {mots.map((mot) => (
            <li
              key={mot}
              className="flex max-w-full items-center rounded-full border border-border bg-surface-sunken pl-3 text-label"
            >
              <span className="min-w-0 wrap-anywhere">{mot}</span>
              <button
                type="button"
                onClick={() => {
                  onMots(mots.filter((autre) => autre !== mot));
                  setRefus(undefined);
                  signaler();
                  champ.current?.focus();
                }}
                className="grid size-11 shrink-0 place-items-center rounded-full text-text-muted hover:text-text md:size-8"
              >
                <IconeFermer className="size-4" />
                <span className="sr-only">Retirer {mot}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </CadreChamp>
  );
}
