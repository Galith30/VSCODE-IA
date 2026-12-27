"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { IconeCoche } from "./icones";

const DUREE = 6000;

const Annoncer = createContext<(texte: string) => void>(() => {});

/** Confirme une action réussie, même si la page change juste après. */
export function useMessageFlottant() {
  return useContext(Annoncer);
}

export function FournisseurMessage({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ texte: string } | null>(null);
  const annoncer = useCallback((texte: string) => setMessage({ texte }), []);

  useEffect(() => {
    if (!message) return;
    const fin = setTimeout(() => setMessage(null), DUREE);
    return () => clearTimeout(fin);
  }, [message]);

  return (
    <Annoncer value={annoncer}>
      {children}
      {/* Toujours présent : les lecteurs d'écran n'annoncent que ses changements. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-40 grid md:justify-items-center"
      >
        {message && (
          <p className="flex items-center gap-2 rounded-md bg-toast px-4 py-3 font-medium text-on-primary shadow-float">
            <IconeCoche />
            {message.texte}
          </p>
        )}
      </div>
    </Annoncer>
  );
}
