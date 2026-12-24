"use client";

import {
  LONGUEUR_CODE,
  codeTermine,
  saisirChiffres,
  type Cases,
} from "@/lib/espace/code";

type Props = {
  id: string;
  libelle: string;
  cases: Cases;
  onChange: (cases: Cases) => void;
  /** Appelé quand le dernier chiffre manquant vient d'être saisi. */
  onComplet?: (code: string) => void;
  desactive?: boolean;
  erreur?: boolean;
  /** Identifiant du message d'erreur ou de l'aide. */
  decritPar?: string;
};

/** Place le curseur dans une case, la première par défaut. */
export function focaliserCase(id: string, index = 0) {
  document.getElementById(`${id}-${index}`)?.focus();
}

/** Six cases, une par chiffre. Coller les 6 chiffres les remplit toutes. */
export function CasesCode({
  id,
  libelle,
  cases,
  onChange,
  onComplet,
  desactive = false,
  erreur = false,
  decritPar,
}: Props) {
  const saisir = (depart: Cases, index: number, texte: string) => {
    const suite = saisirChiffres(depart, index, texte);
    onChange(suite.cases);
    if (suite.focus !== index) focaliserCase(id, suite.focus);
    const code = codeTermine(cases, suite.cases);
    if (code) onComplet?.(code);
  };

  const surTouche = (touche: string, index: number): boolean => {
    if (touche === "Backspace" && cases[index] === "" && index > 0) {
      onChange(cases.map((chiffre, i) => (i === index - 1 ? "" : chiffre)));
      focaliserCase(id, index - 1);
      return true;
    }
    if (touche === "ArrowLeft" && index > 0) {
      focaliserCase(id, index - 1);
      return true;
    }
    if (touche === "ArrowRight" && index < LONGUEUR_CODE - 1) {
      focaliserCase(id, index + 1);
      return true;
    }
    // Le même chiffre ne change pas la case : le navigateur ne prévient pas.
    if (/^[0-9]$/.test(touche) && touche === cases[index]) {
      focaliserCase(id, Math.min(index + 1, LONGUEUR_CODE - 1));
      return true;
    }
    return false;
  };

  return (
    <div
      role="group"
      aria-label={libelle}
      aria-describedby={decritPar}
      className={`flex gap-1.5 md:gap-2 ${erreur ? "animate-secousse" : ""}`}
    >
      {cases.map((chiffre, index) => (
        <input
          key={index}
          id={`${id}-${index}`}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label={`Chiffre ${index + 1} sur ${LONGUEUR_CODE}`}
          aria-invalid={erreur || undefined}
          disabled={desactive}
          value={chiffre}
          onFocus={(evenement) => evenement.target.select()}
          onChange={(evenement) => saisir(cases, index, evenement.target.value)}
          onKeyDown={(evenement) => {
            const { key, ctrlKey, metaKey, altKey } = evenement;
            if (ctrlKey || metaKey || altKey) return;
            if (surTouche(key, index)) evenement.preventDefault();
          }}
          onPaste={(evenement) => {
            evenement.preventDefault();
            const vides = cases.map((c, i) => (i === index ? "" : c));
            const texte = evenement.clipboardData.getData("text");
            if (/\d/.test(texte)) saisir(vides, index, texte);
          }}
          className="h-12 w-10 min-w-0 rounded-md border border-border-strong bg-surface text-center text-code-digit tabular-nums aria-invalid:border-danger aria-invalid:bg-danger-soft disabled:bg-surface-sunken disabled:text-text-muted md:h-[52px] md:w-11"
        />
      ))}
    </div>
  );
}
