import { useSyncExternalStore } from "react";
import { vi } from "vitest";

// Remplace « contexte-espace » dans les tests d'écran : l'essai choisit l'état.
let vue = { etat: "ouvert", restant: 900, fenetre: null as string | null };
const abonnes = new Set<() => void>();

export const changerEspace = (partie: Partial<typeof vue>) => {
  vue = { ...vue, ...partie };
  abonnes.forEach((prevenir) => prevenir());
};
export const lireFenetre = () => vue.fenetre;
export const relire = vi.fn();

const actions = {
  relire,
  verrouiller: vi.fn(),
  setFenetre: (fenetre: string | null) => changerEspace({ fenetre }),
};
const abonner = (prevenir: () => void) => {
  abonnes.add(prevenir);
  return () => void abonnes.delete(prevenir);
};
const useVue = () => useSyncExternalStore(abonner, () => vue, () => vue);

export const useEspace = () => ({ ...actions, ...useVue() });
export const useEtatEspace = () => useVue().etat;
export const useEspaceStable = () => actions;
