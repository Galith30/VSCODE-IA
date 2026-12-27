"use client";

import {
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

import { ChampsModifies } from "./champs-modifies";
import { IconeAlerte } from "./icones";

type Commun = {
  id: string;
  name: string;
  libelle: string;
  erreur?: ReactNode;
  aide?: ReactNode;
};

type Props = Omit<
  ComponentProps<"input">,
  "className" | "onChange" | "value" | "ref"
> &
  Commun & { value: string; onValeur: (valeur: string) => void };

/** L'apparence d'une case, sans ses marges ni sa hauteur. */
export const styleCase =
  "w-full rounded-md border border-border-strong bg-surface text-text aria-invalid:border-2 aria-invalid:border-danger disabled:bg-surface-sunken disabled:text-text-muted";

/** Ce qui relie une case à son erreur et à son aide, pour les lecteurs d'écran. */
export function useLiens({ id, name, erreur: recue, aide }: Omit<Commun, "libelle">) {
  const erreur = useContext(ChampsModifies).has(name) ? null : recue;
  const description =
    [erreur && `${id}-erreur`, aide && `${id}-aide`]
      .filter(Boolean)
      .join(" ") || undefined;
  return {
    erreur,
    attributs: {
      id,
      name,
      "aria-invalid": erreur ? true : undefined,
      "aria-describedby": description,
    } as const,
  };
}

/**
 * Le navigateur peut remplir la case avant que React soit prêt. Sans cette
 * lecture, React la croit vide et l'efface à la première frappe.
 */
export function useSaisiePrecoce<Case extends { value: string }>(
  value: string,
  onValeur: (valeur: string) => void,
) {
  const element = useRef<Case>(null);
  useLayoutEffect(() => {
    const affichee = element.current?.value ?? "";
    if (affichee !== value) onValeur(affichee);
  });
  return element;
}

/** La raison d'un refus, sous un champ. */
export function ErreurChamp({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div
      id={`${id}-erreur`}
      className="flex items-start gap-1.5 text-label text-danger"
    >
      <IconeAlerte className="mt-px size-4" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Le libellé au-dessus d'une case, puis son erreur et son aide. */
export function CadreChamp({
  id,
  libelle,
  erreur,
  aide,
  children,
}: Omit<Commun, "name"> & { children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={id} className="text-label">
        {libelle}
      </label>
      {children}
      {erreur && <ErreurChamp id={id}>{erreur}</ErreurChamp>}
      {aide && (
        <div id={`${id}-aide`} className="text-small text-text-muted">
          {aide}
        </div>
      )}
    </div>
  );
}

/** Un champ d'une ligne, avec « Afficher » pour un mot de passe. */
export function Champ({
  id,
  name,
  libelle,
  value,
  onValeur,
  erreur: erreurRecue,
  aide,
  ...input
}: Props) {
  const element = useSaisiePrecoce<HTMLInputElement>(value, onValeur);
  const { erreur, attributs } = useLiens({ id, name, erreur: erreurRecue, aide });
  const [visible, setVisible] = useState(false);
  const estMotDePasse = input.type === "password";

  return (
    <CadreChamp id={id} libelle={libelle} erreur={erreur} aide={aide}>
      <div className="relative">
        <input
          {...input}
          {...attributs}
          ref={element}
          value={value}
          onChange={(evenement) => onValeur(evenement.target.value)}
          type={estMotDePasse && visible ? "text" : input.type}
          className={`${styleCase} min-h-11 pl-3 md:min-h-10 ${estMotDePasse ? "pr-24" : "pr-3"}`}
        />
        {estMotDePasse && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-controls={id}
            className="absolute inset-y-0.5 right-0.5 rounded-md px-3 text-label text-primary hover:bg-ai-soft"
          >
            {visible ? "Masquer" : "Afficher"}
            <span className="sr-only"> le mot de passe</span>
          </button>
        )}
      </div>
    </CadreChamp>
  );
}
