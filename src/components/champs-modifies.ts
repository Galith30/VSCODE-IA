import { createContext } from "react";

/** Les champs modifiés depuis le dernier refus : leur erreur n'est plus vraie. */
export const ChampsModifies = createContext<ReadonlySet<string>>(new Set());

/** Pour un champ qui change par un bouton, sans saisie : dire son nom au formulaire. */
export const SignalerSaisie = createContext<(nom: string) => void>(() => {});
