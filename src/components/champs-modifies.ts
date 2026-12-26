import { createContext } from "react";

/** Les champs modifiés depuis le dernier refus : leur erreur n'est plus vraie. */
export const ChampsModifies = createContext<ReadonlySet<string>>(new Set());
