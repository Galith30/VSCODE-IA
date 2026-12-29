"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { EncadreErreur } from "@/components/encadre";
import { ErreurChargement } from "@/components/erreur-chargement";
import { IconeCadenasOuvert, IconeReessayer } from "@/components/icones";
import { Squelette } from "@/components/squelette";
import { boutonPrincipal, boutonSecondaire } from "@/components/styles";
import { ESPACE } from "@/lib/adresses";

import { useEspaceStable, useEtatEspace } from "./contexte-espace";

/**
 * Dit si un contenu personnel peut être à l'écran : l'espace est ouvert, et la page
 * est affichée. Next.js garde les pages quittées, cachées : elles ne suivent plus
 * l'état de l'espace, donc leur contenu personnel en est retiré.
 */
export function usePersonnelVisible(): boolean {
  const etat = useEtatEspace();
  const [affichee, setAffichee] = useState(false);
  useLayoutEffect(() => {
    // Avant le premier dessin : le contenu d'un espace verrouillé n'apparaît jamais.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- suit l'affichage
    setAffichee(true);
    return () => setAffichee(false);
  }, []);
  return affichee && etat === "ouvert";
}

/**
 * Au premier chargement, Next.js écrit aussi les données de la page dans des balises
 * « script », qui y restent. Déjà lues une fois la page chargée, elles sont retirées :
 * sinon, un dossier resterait dans la page après le verrouillage.
 */
function effacerDonneesInitiales() {
  const effacer = () => {
    for (const script of document.querySelectorAll("script:not([src])")) {
      if (script.textContent.includes("__next_f")) script.remove();
    }
  };
  if (document.readyState === "complete") return effacer();
  window.addEventListener("load", effacer, { once: true });
  return () => window.removeEventListener("load", effacer);
}

type Props = {
  /** Faux : le contenu n'est pas personnel, il est toujours montré. */
  actif?: boolean;
  /** Montré à la place du contenu quand l'espace est verrouillé. */
  message?: string;
  /** Montré quand l'espace n'existe pas encore. */
  aCreer?: ReactNode;
  children: ReactNode;
};

/**
 * Montre un contenu personnel seulement quand l'espace est ouvert ; sinon, demande le
 * code. Le contenu est retiré de la page, pas seulement caché. C'est la base qui
 * protège : ceci masque à temps ce que le navigateur a déjà reçu.
 */
export function GardePersonnel({
  actif = true,
  message = "Votre espace personnel est verrouillé. Son contenu est masqué.",
  aCreer,
  children,
}: Props) {
  const etat = useEtatEspace();
  const visible = usePersonnelVisible();
  const { relire, setFenetre } = useEspaceStable();
  const ferme = actif && (etat === "verrouille" || etat === "bloque");

  useEffect(() => (actif ? effacerDonneesInitiales() : undefined), [actif]);

  // La fenêtre du code s'ouvre d'elle-même.
  useEffect(() => {
    if (!ferme) return;
    setFenetre("code");
    return () => setFenetre(null);
  }, [ferme, setFenetre]);

  if (!actif || visible) return children;
  switch (etat) {
    case "chargement":
    case "ouvert":
      return <Squelette lignes={3} />;
    case "panne":
      return (
        <EncadreErreur>
          <div className="grid justify-items-start gap-3">
            <p>
              Impossible de charger votre espace personnel. Vérifiez votre
              connexion puis réessayez.
            </p>
            <button
              type="button"
              onClick={() => void relire()}
              className={boutonSecondaire}
            >
              <IconeReessayer />
              Réessayer
            </button>
          </div>
        </EncadreErreur>
      );
    case "a_creer":
      return (
        aCreer ?? (
          <div className="grid justify-items-start gap-4">
            <p>Créez votre espace personnel pour y ranger un dossier client.</p>
            <Link href={ESPACE} className={boutonPrincipal}>
              Créer mon espace
            </Link>
          </div>
        )
      );
  }

  return (
    <div className="grid justify-items-start gap-4">
      <p>{message}</p>
      <button
        type="button"
        onClick={() => setFenetre("code")}
        className={boutonPrincipal}
      >
        <IconeCadenasOuvert />
        Ouvrir mon espace
      </button>
      {/* Toujours trois blocs : ils ne disent rien du nombre de dossiers. */}
      <div aria-hidden="true" className="grid w-full gap-3">
        {[1, 2, 3].map((bloc) => (
          <div
            key={bloc}
            className="h-16 rounded-lg border border-dashed border-border bg-[repeating-linear-gradient(135deg,var(--color-surface-sunken)_0_12px,var(--color-background)_12px_24px)]"
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Dans `GardePersonnel`, à la place d'un contenu que la base a refusé parce que
 * l'espace était verrouillé : le redemande dès que l'espace est ouvert.
 */
export function AttendreOuverture() {
  const { refresh } = useRouter();
  const { relire } = useEspaceStable();
  const [, demarrer] = useTransition();
  const [recu, setRecu] = useState(false);

  useEffect(() => {
    // L'écran croit peut-être l'espace ouvert alors que la base l'a verrouillé.
    void relire();
    demarrer(() => {
      refresh();
      setRecu(true);
    });
  }, [relire, refresh]);

  // Le contenu, s'il arrive, prend cette place au même moment.
  return recu ? (
    <ErreurChargement quoi="ce contenu" />
  ) : (
    <Squelette lignes={3} />
  );
}
