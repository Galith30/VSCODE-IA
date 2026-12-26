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

type Props = Omit<
  ComponentProps<"input">,
  "className" | "onChange" | "value" | "ref"
> & {
  id: string;
  name: string;
  libelle: string;
  value: string;
  onValeur: (valeur: string) => void;
  erreur?: ReactNode;
  aide?: ReactNode;
};

/** Un champ avec son libellé, son aide et son erreur, reliés pour les lecteurs d'écran. */
export function Champ({
  id,
  libelle,
  onValeur,
  erreur: erreurRecue,
  aide,
  ...input
}: Props) {
  const element = useRef<HTMLInputElement>(null);
  const erreur = useContext(ChampsModifies).has(input.name) ? null : erreurRecue;
  const [visible, setVisible] = useState(false);
  const estMotDePasse = input.type === "password";
  const description =
    [erreur && `${id}-erreur`, aide && `${id}-aide`]
      .filter(Boolean)
      .join(" ") || undefined;

  // Le navigateur peut remplir la case avant que React soit prêt. Sans cette
  // lecture, React la croit vide et l'efface à la première frappe.
  useLayoutEffect(() => {
    const affichee = element.current?.value ?? "";
    if (affichee !== input.value) onValeur(affichee);
  });

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-label">
        {libelle}
      </label>
      <div className="relative">
        <input
          {...input}
          ref={element}
          onChange={(evenement) => onValeur(evenement.target.value)}
          id={id}
          type={estMotDePasse && visible ? "text" : input.type}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={description}
          className={`min-h-11 w-full rounded-md border border-border-strong bg-surface pl-3 text-text aria-invalid:border-2 aria-invalid:border-danger disabled:bg-surface-sunken disabled:text-text-muted md:min-h-10 ${estMotDePasse ? "pr-24" : "pr-3"}`}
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
      {erreur && (
        <div
          id={`${id}-erreur`}
          className="flex items-start gap-1.5 text-label text-danger"
        >
          <IconeAlerte className="mt-px size-4" />
          <div className="min-w-0">{erreur}</div>
        </div>
      )}
      {aide && (
        <div id={`${id}-aide`} className="text-small text-text-muted">
          {aide}
        </div>
      )}
    </div>
  );
}
