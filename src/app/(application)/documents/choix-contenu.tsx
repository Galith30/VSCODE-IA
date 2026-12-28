"use client";

import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ErreurChamp, useLiens } from "@/components/champ";
import { SignalerSaisie } from "@/components/champs-modifies";
import { IconeAlerte, IconeDocument, IconeRoue } from "@/components/icones";
import { boutonDiscret, boutonSecondaire } from "@/components/styles";
import { formaterTaille, type FormatFichier } from "@/lib/documents/fichiers";
import { lireFichier, type FichierLu } from "@/lib/documents/lire-fichier";

/** Les téléphones reconnaissent mieux un type qu'une fin de nom. */
const ACCEPTES =
  ".pdf,.txt,.md,.markdown,application/pdf,text/plain,text/markdown";

export type Mode = "fichier" | "texte";
const NOMS_FORMATS: Record<FormatFichier, string> = {
  pdf: "PDF",
  txt: "TXT",
  md: "Markdown",
};
const CHOIX: { mode: Mode; libelle: string }[] = [
  { mode: "fichier", libelle: "Importer un fichier" },
  { mode: "texte", libelle: "Coller un texte" },
];

export type EtatFichier =
  | { etat: "aucun"; erreur?: string }
  | { etat: "lecture"; nom: string; page?: { numero: number; total: number } }
  | { etat: "pret"; lu: FichierLu }
  /** Son nom reste à l'écran, mais son contenu n'est pas gardé : il ne peut pas partir. */
  | { etat: "refuse"; nom: string; taille: number; erreur: string };

type Props = {
  /** L'identifiant du bouton qui choisit le fichier. */
  id: string;
  mode: Mode;
  onMode: (mode: Mode) => void;
  /** Le format du fichier à remplacer, quand on modifie un document. */
  actuel?: FormatFichier;
  fichier: EtatFichier;
  onFichier: (fichier: EtatFichier) => void;
  /** Un fichier vient d'être lu : son nom peut remplir le titre. */
  onLu: (lu: FichierLu) => void;
  erreur?: string;
  /** De 0 à 100, pendant l'envoi du fichier. */
  envoi: number | null;
  /** La zone de texte, montrée à la place du fichier. */
  zoneTexte: ReactNode;
};

const porteUnFichier = (evenement: { dataTransfer: DataTransfer | null }) =>
  evenement.dataTransfer?.types.includes("Files") ?? false;

/**
 * Lâché à côté de la zone, ou pendant qu'on écrit un texte, un fichier s'ouvrirait
 * à la place de la page.
 */
export function useRetenirFichiers() {
  useEffect(() => {
    const retenir = (evenement: DragEvent) => {
      if (porteUnFichier(evenement)) evenement.preventDefault();
    };
    window.addEventListener("dragover", retenir);
    window.addEventListener("drop", retenir);
    return () => {
      window.removeEventListener("dragover", retenir);
      window.removeEventListener("drop", retenir);
    };
  }, []);
}

/**
 * « Importer un fichier » ou « Coller un texte ». Passer de l'un à l'autre garde les
 * deux. Avec `actuel`, il n'y a pas de choix : on garde le fichier ou on le remplace.
 */
export function ChoixContenu({
  id,
  mode,
  onMode,
  actuel,
  fichier,
  onFichier,
  onLu,
  erreur: recue,
  envoi,
  zoneTexte,
}: Props) {
  const signaler = useContext(SignalerSaisie);
  const lecture = useRef<AbortController>(null);
  const choixTexte = useRef<HTMLInputElement>(null);

  // La page quittée, la lecture en cours s'arrête.
  useEffect(() => () => lecture.current?.abort(), []);
  // Un choix fait avant que React soit prêt.
  useLayoutEffect(() => {
    if (choixTexte.current?.checked) onMode("texte");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- au premier affichage
  }, []);

  const lire = async (fichiers: FileList | null) => {
    if (!fichiers?.length || envoi !== null) return;
    lecture.current?.abort();
    signaler("fichier");
    if (fichiers.length > 1) {
      onFichier({ etat: "aucun", erreur: "Choisissez un seul fichier à la fois." });
      return;
    }
    const [choisi] = fichiers;
    const { signal } = (lecture.current = new AbortController());
    onFichier({ etat: "lecture", nom: choisi.name });
    try {
      const resultat = await lireFichier(choisi, signal, (numero, total) => {
        if (signal.aborted) return;
        onFichier({ etat: "lecture", nom: choisi.name, page: { numero, total } });
      });
      if (signal.aborted) return;
      if (!resultat.lu) {
        const { name: nom, size: taille } = choisi;
        return onFichier({ etat: "refuse", nom, taille, erreur: resultat.erreur });
      }
      onFichier({ etat: "pret", lu: resultat.lu });
      onLu(resultat.lu);
      signaler("titre");
    } catch {
      // Un autre fichier a été choisi, ou celui-ci a été retiré.
    }
  };

  const zoneFichier = (
    <ZoneFichier
      id={id}
      actuel={actuel}
      fichier={fichier}
      erreur={recue}
      envoi={envoi}
      onChoisir={lire}
      onRetirer={() => {
        lecture.current?.abort();
        signaler("fichier");
        onFichier({ etat: "aucun" });
      }}
    />
  );
  if (actuel) return zoneFichier;

  return (
    <div className="grid min-w-0 gap-3">
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-label">Contenu</legend>
        <div className="flex flex-wrap gap-2">
          {CHOIX.map(({ mode: valeur, libelle }) => (
            <label
              key={valeur}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border-strong px-3.5 font-medium has-checked:border-primary has-checked:bg-ai-soft md:min-h-10"
            >
              <input
                ref={valeur === "texte" ? choixTexte : undefined}
                type="radio"
                name="mode"
                value={valeur}
                checked={mode === valeur}
                onChange={() => {
                  // L'erreur de l'autre choix ne concerne plus l'écran.
                  signaler(mode);
                  onMode(valeur);
                }}
                className="size-4 accent-primary"
              />
              {libelle}
            </label>
          ))}
        </div>
      </fieldset>
      {mode === "texte" ? zoneTexte : zoneFichier}
    </div>
  );
}

function ZoneFichier({
  id,
  actuel,
  fichier,
  erreur: recue,
  envoi,
  onChoisir,
  onRetirer,
}: {
  id: string;
  actuel?: FormatFichier;
  fichier: EtatFichier;
  erreur?: string;
  envoi: number | null;
  onChoisir: (fichiers: FileList | null) => void;
  onRetirer: () => void;
}) {
  const champ = useRef<HTMLInputElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const [survol, setSurvol] = useState(false);
  const { erreur: erreurEnvoi, attributs } = useLiens({
    id,
    name: "fichier",
    erreur: recue,
    aide: true,
  });
  const refus =
    fichier.etat === "aucun" || fichier.etat === "refuse" ? fichier.erreur : undefined;
  const erreur = refus ?? erreurEnvoi;

  return (
    <div className="grid min-w-0 gap-1.5">
      <div
        onDragOver={(evenement) => setSurvol(porteUnFichier(evenement))}
        onDragLeave={(evenement) => {
          if (!evenement.currentTarget.contains(evenement.relatedTarget as Node)) {
            setSurvol(false);
          }
        }}
        onDrop={(evenement) => {
          setSurvol(false);
          if (!porteUnFichier(evenement)) return;
          evenement.preventDefault();
          onChoisir(evenement.dataTransfer.files);
        }}
        className={`grid min-w-0 justify-items-center gap-3 rounded-md border border-dashed px-4 py-6 text-center ${
          erreur ? "border-danger" : "border-border-strong"
        } ${survol ? "bg-ai-soft" : "bg-surface"}`}
      >
        {fichier.etat === "aucun" && actuel && (
          <div className="grid gap-1">
            <p className="flex items-center justify-center gap-2 font-medium">
              <IconeDocument />
              Fichier actuel : {NOMS_FORMATS[actuel]}
            </p>
            <p className="text-text-muted">
              Pour le remplacer, glissez un nouveau fichier ici ou choisissez-le.
            </p>
          </div>
        )}
        {fichier.etat === "aucun" && !actuel && (
          <p>Glissez un fichier ici ou choisissez-le.</p>
        )}
        {fichier.etat !== "aucun" && (
          <div className="grid max-w-full gap-1">
            <p className="flex min-w-0 items-center justify-center gap-2 font-medium">
              <IconeDocument />
              <span className="min-w-0 wrap-anywhere">
                {fichier.etat === "pret" ? fichier.lu.nom : fichier.nom}
              </span>
            </p>
            {fichier.etat === "lecture" && (
              <p className="flex items-center justify-center gap-2 text-text-muted">
                <IconeRoue />
                {fichier.page
                  ? `Lecture du PDF… page ${fichier.page.numero} sur ${fichier.page.total}`
                  : "Lecture du fichier…"}
              </p>
            )}
            {fichier.etat === "pret" && (
              <p className="text-small text-text-muted">
                {formaterTaille(fichier.lu.contenu.size)} · Texte lu
              </p>
            )}
            {fichier.etat === "refuse" && (
              <p className="flex flex-wrap items-center justify-center gap-x-1 text-small text-text-muted">
                {formaterTaille(fichier.taille)} ·
                <span className="inline-flex items-center gap-1 font-semibold text-danger">
                  <IconeAlerte className="size-4" />
                  Refusé
                </span>
              </p>
            )}
          </div>
        )}
        {envoi !== null && (
          <div
            role="progressbar"
            aria-label="Envoi du fichier"
            aria-valuenow={envoi}
            className="h-2 w-full max-w-sm overflow-hidden rounded-full bg-skeleton"
          >
            <div className="h-full bg-primary" style={{ width: `${envoi}%` }} />
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            id={id}
            ref={bouton}
            aria-describedby={
              refus ? `${id}-erreur ${id}-aide` : attributs["aria-describedby"]
            }
            onClick={() => champ.current?.click()}
            className={boutonSecondaire}
          >
            {fichier.etat !== "aucun"
              ? "Choisir un autre fichier"
              : actuel
                ? "Remplacer le fichier"
                : "Choisir un fichier"}
          </button>
          {fichier.etat !== "aucun" && envoi === null && (
            <button
              type="button"
              onClick={() => {
                onRetirer();
                bouton.current?.focus();
              }}
              className={boutonDiscret}
            >
              Retirer
              <span className="sr-only"> le fichier</span>
            </button>
          )}
        </div>
        <input
          ref={champ}
          type="file"
          accept={ACCEPTES}
          hidden
          onChange={(evenement) => {
            onChoisir(evenement.target.files);
            // Le même fichier, corrigé entre-temps, peut être choisi de nouveau.
            evenement.target.value = "";
          }}
        />
      </div>
      {erreur && <ErreurChamp id={id}>{erreur}</ErreurChamp>}
      <p id={`${id}-aide`} className="text-small text-text-muted">
        PDF, TXT ou Markdown · 20 Mo maximum
        {actuel &&
          fichier.etat === "pret" &&
          " · Le fichier actuel sera remplacé à l'enregistrement."}
      </p>
      {/* Toujours présent : les lecteurs d'écran n'annoncent que ses changements. */}
      <p role="status" className="sr-only">
        {fichier.etat === "lecture" && "Lecture du fichier…"}
        {fichier.etat === "pret" && `Fichier lu : ${fichier.lu.nom}`}
        {fichier.etat === "refuse" && `Fichier refusé : ${fichier.nom}. `}
        {refus}
      </p>
    </div>
  );
}
