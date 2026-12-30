"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { relancer } from "@/app/(application)/documents/actions";
import { demanderStatuts } from "@/components/documents/preparation";
import { EncadreErreur } from "@/components/encadre";
import { IconeRoue } from "@/components/icones";
import { boutonSecondaire } from "@/components/styles";
import { demanderConnexion } from "@/lib/demander-connexion";

const RYTHME = 2_000;
/** Le suivi ne répond plus : après une minute, on s'arrête. */
const PANNES_MAX = 30;

const ARRETS = {
  limite:
    "La limite de préparations est atteinte pour aujourd'hui. Reprenez demain : les documents déjà préparés sont gardés.",
  trop_de_demandes: "L'IA reçoit trop de demandes. Reprenez dans quelques minutes.",
  panne: "L'IA ne répond pas pour le moment. Reprenez plus tard.",
  connexion: "La préparation est interrompue. Vérifiez votre connexion puis reprenez.",
};
type Arret = keyof typeof ARRETS;
/** `absent` : supprimé entre-temps, ce n'est pas une panne. */
type Fin = "pret" | "absent" | "session_expiree" | Arret;

const attendre = (signal: AbortSignal) =>
  new Promise<void>((finir) => {
    const delai = setTimeout(finir, RYTHME);
    signal.addEventListener("abort", () => (clearTimeout(delai), finir()), { once: true });
  });

/** Prépare un document et attend la fin. Le serveur continue seul si la page est fermée. */
async function preparer(id: string, signal: AbortSignal): Promise<Fin> {
  switch (await relancer(id).catch(() => "panne" as const)) {
    case "session_expiree":
      return "session_expiree";
    case "limite":
      return "limite";
    case "panne":
      return "connexion";
    case "introuvable":
    case "verrouille":
      return "absent";
  }
  let pannes = 0;
  while (!signal.aborted) {
    await attendre(signal);
    const reponse = await demanderStatuts([id], signal);
    if (reponse.etat === "session_expiree") return "session_expiree";
    if (reponse.etat !== "lus") {
      pannes += 1;
      if (pannes === PANNES_MAX) return "connexion";
      continue;
    }
    pannes = 0;
    const statut = reponse.statuts[id];
    if (!statut) return "absent";
    if (statut.statut === "pret") return "pret";
    if (statut.statut === "erreur") {
      return statut.raison === "limite" || statut.raison === "trop_de_demandes"
        ? statut.raison
        : "panne";
    }
  }
  return "connexion";
}

type Etat =
  | { etape: "repos" }
  | { etape: "en_cours"; rang: number; total: number }
  | { etape: "fini"; prets: number; total: number; arret?: Arret };

/**
 * Prépare tous les documents partagés qui en ont besoin, l'un après l'autre : Google limite
 * les demandes par minute. S'arrête à la première limite ou panne.
 */
export function PreparerDocuments({ ids }: { ids: string[] }) {
  const { refresh } = useRouter();
  const [etat, setEtat] = useState<Etat>({ etape: "repos" });
  const abandon = useRef<AbortController>(undefined);
  const bouton = useRef<HTMLButtonElement>(null);
  const bilan = useRef<HTMLParagraphElement>(null);
  // Next.js garde la page quittée en mémoire : au retour, le bouton est de nouveau prêt.
  useEffect(
    () => () => {
      abandon.current?.abort();
      setEtat({ etape: "repos" });
    },
    [],
  );

  const enCours = etat.etape === "en_cours";
  const lancer = async () => {
    if (enCours) return;
    const { signal } = (abandon.current = new AbortController());
    const total = ids.length;
    let prets = 0;
    let arret: Arret | undefined;
    for (const [rang, id] of ids.entries()) {
      setEtat({ etape: "en_cours", rang: rang + 1, total });
      const fin = await preparer(id, signal);
      if (signal.aborted) return;
      if (fin === "session_expiree") return demanderConnexion();
      if (fin === "pret") prets += 1;
      else if (fin !== "absent") {
        arret = fin;
        break;
      }
    }
    // Le bouton va disparaître s'il ne reste rien : le clavier passe au résultat.
    if (!arret && document.activeElement === bouton.current) {
      bilan.current?.focus({ preventScroll: true });
    }
    setEtat({ etape: "fini", prets, total, arret });
    refresh();
  };

  if (ids.length === 0 && etat.etape === "repos") return null;
  return (
    <section
      aria-label="Préparation des documents pour l'IA"
      className="grid justify-items-start gap-3 rounded-lg border border-border bg-surface p-4 shadow-flat"
    >
      {(ids.length > 0 || enCours) && (
        <>
          <p className="text-text-muted">
            L&apos;IA ne peut pas encore utiliser certains documents partagés. Chacun compte
            dans vos préparations du jour.
          </p>
          {/* Jamais désactivé : il perdrait le focus. */}
          <button
            ref={bouton}
            type="button"
            onClick={lancer}
            aria-disabled={enCours}
            className={boutonSecondaire}
          >
            {enCours && <IconeRoue />}
            Préparer les documents ({enCours ? etat.total : ids.length})
          </button>
        </>
      )}
      <p ref={bilan} role="status" tabIndex={-1} className="empty:hidden">
        {etat.etape === "en_cours" &&
          `Préparation : ${etat.rang} sur ${etat.total}. Gardez cette page ouverte.`}
        {etat.etape === "fini" &&
          `${etat.prets} document${etat.prets > 1 ? "s" : ""} sur ${etat.total} ${etat.prets > 1 ? "sont prêts" : "est prêt"}.`}
      </p>
      {etat.etape === "fini" && etat.arret && (
        <EncadreErreur>{ARRETS[etat.arret]}</EncadreErreur>
      )}
    </section>
  );
}
