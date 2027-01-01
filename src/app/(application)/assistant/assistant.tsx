"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { ConstellationVivante } from "@/components/assistant/constellation";
import { demander } from "@/components/assistant/demander";
import { ErreurChamp, styleCase, useSaisiePrecoce } from "@/components/champ";
import { EncadreErreur, EncadreInfo } from "@/components/encadre";
import {
  IconeCoche,
  IconeConstellation,
  IconeCopier,
  IconeEnvoyer,
  IconeGlobe,
  IconeInfo,
} from "@/components/icones";
import { boutonDiscret, boutonPrincipal, lien } from "@/components/styles";
import { BIBLIOTHEQUE } from "@/lib/adresses";
import {
  AVEU,
  QUESTION_MAX,
  nettoyerQuestion,
  type CodeErreur,
  type Evenement,
  type Source,
} from "@/lib/assistant/echange";
import { demanderConnexion } from "@/lib/demander-connexion";

const SUGGESTIONS = [
  "Comment facture-t-on un client indépendant ?",
  "Qui contacter pour un congé, et combien de temps avant ?",
  "Comment se passe l'accueil d'un nouveau client ?",
  "Quel montant me rembourse-t-on pour un déjeuner en déplacement ?",
];

type Echange = {
  question: string;
  texte: string;
  sources: Source[];
  etat: "recherche" | "ecriture" | "repondu" | "introuvable" | CodeErreur;
};

const enCours = (echange: Echange | null) =>
  echange?.etat === "recherche" || echange?.etat === "ecriture";

/** L'échange, après un événement du serveur. */
function suivre(echange: Echange, evenement: Evenement): Echange {
  switch (evenement.type) {
    case "debut":
      return echange;
    case "texte":
      return { ...echange, etat: "ecriture", texte: echange.texte + evenement.texte };
    case "sources":
      return { ...echange, sources: evenement.sources };
    case "fin":
      return { ...echange, etat: evenement.etat };
    case "erreur":
      return { ...echange, etat: evenement.code };
  }
}

/** Une question à la fois : la suivante remplace la précédente à l'écran (avant la 4.8). */
export function Assistant() {
  const [saisie, setSaisie] = useState("");
  const [echange, setEchange] = useState<Echange | null>(null);
  const champ = useSaisiePrecoce<HTMLTextAreaElement>(saisie, setSaisie);
  const fil = useRef<HTMLDivElement>(null);
  /** Change aussitôt, sans attendre React : Entrée deux fois n'envoie qu'une question. */
  const occupe = useRef(false);

  const tropLongue = nettoyerQuestion(saisie).length > QUESTION_MAX;
  const attente = enCours(echange);

  const poser = async (texte: string) => {
    const question = nettoyerQuestion(texte);
    if (!question || question.length > QUESTION_MAX || occupe.current) return;
    occupe.current = true;
    setSaisie("");
    setEchange({ question, texte: "", sources: [], etat: "recherche" });
    champ.current?.focus();
    fil.current?.scrollIntoView?.({ block: "start" });
    await demander(question, (evenement) => {
      setEchange((avant) => avant && suivre(avant, evenement));
      if (evenement.type !== "erreur") return;
      // La question revient dans le champ, sauf si une autre y est déjà commencée.
      setSaisie((avant) => avant || question);
      if (evenement.code === "SESSION_EXPIREE") void demanderConnexion();
    });
    occupe.current = false;
  };

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col gap-5 lg:min-h-[calc(100dvh-3.5rem)]">
      <h1 className="text-h1-phone md:text-h1">Assistant IA</h1>
      <p className="flex items-center gap-2 rounded-md border border-shared-border bg-shared-soft px-3.5 py-2.5 text-label text-shared">
        <IconeGlobe />
        Interroge : Partagés uniquement
      </p>

      <div ref={fil} className="grid w-full max-w-[760px] scroll-mt-20 gap-4 self-center">
        {echange ? (
          <>
            <p className="max-w-[90%] justify-self-end rounded-lg rounded-br-sm bg-primary px-3.5 py-2.5 wrap-anywhere whitespace-pre-wrap text-on-primary md:max-w-[80%]">
              <span className="sr-only">Votre question : </span>
              {echange.question}
            </p>
            <Reponse echange={echange} />
          </>
        ) : (
          <Accueil onChoisir={poser} />
        )}
      </div>
      {/* Toujours présent : les lecteurs d'écran n'annoncent que ses changements. */}
      <p role="status" className="sr-only">
        {attente && "Réponse en cours"}
        {(echange?.etat === "repondu" || echange?.etat === "introuvable") && "Réponse terminée"}
      </p>

      <form
        onSubmit={(evenement) => {
          evenement.preventDefault();
          void poser(saisie);
        }}
        className="sticky bottom-0 mt-auto grid w-full max-w-[760px] gap-2 self-center bg-background py-3"
      >
        <label htmlFor="question" className="text-label">
          Votre question
        </label>
        <div className="flex items-end gap-2">
          <textarea
            ref={champ}
            id="question"
            rows={1}
            value={saisie}
            onChange={(evenement) => setSaisie(evenement.target.value)}
            onKeyDown={(evenement) => {
              // Pendant la saisie d'un accent composé, Entrée valide l'accent.
              if (evenement.key !== "Enter" || evenement.shiftKey || evenement.nativeEvent.isComposing) return;
              evenement.preventDefault();
              void poser(saisie);
            }}
            placeholder="Posez une question…"
            autoComplete="off"
            aria-invalid={tropLongue || undefined}
            aria-describedby={tropLongue ? "question-erreur" : undefined}
            className={`${styleCase} field-sizing-content max-h-40 min-h-11 resize-none px-3 py-2.5 placeholder:text-text-muted`}
          />
          <button
            type="submit"
            disabled={attente || tropLongue || !saisie.trim()}
            className={boutonPrincipal}
          >
            <IconeEnvoyer />
            Envoyer
          </button>
        </div>
        <div role="status" className="empty:hidden">
          {tropLongue && (
            <ErreurChamp id="question">
              Votre question est trop longue. Raccourcissez-la pour l&apos;envoyer.
            </ErreurChamp>
          )}
        </div>
      </form>
    </div>
  );
}

function Accueil({ onChoisir }: { onChoisir: (question: string) => void }) {
  return (
    <div className="grid justify-items-center gap-3 py-6 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-ai-soft text-primary">
        <IconeConstellation className="size-7" />
      </span>
      <h2 className="text-h2">Que voulez-vous savoir ?</h2>
      <p className="text-text-muted">
        Je réponds à partir des documents de NexaWorks, et je cite toujours mes sources.
      </p>
      <ul className="grid w-full max-w-[620px] gap-2.5 pt-2 md:grid-cols-2">
        {SUGGESTIONS.map((question) => (
          <li key={question} className="grid">
            <button
              type="button"
              onClick={() => onChoisir(question)}
              className="min-h-11 rounded-lg border border-border bg-surface px-3.5 py-3 text-left text-label hover:border-ai-border hover:bg-ai-soft"
            >
              {question}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Reponse({ echange }: { echange: Echange }) {
  const { etat, texte, sources } = echange;
  switch (etat) {
    case "recherche":
      return (
        <p className="flex items-center gap-2.5 font-medium text-primary">
          <ConstellationVivante />
          Je cherche dans les documents…
        </p>
      );
    case "introuvable":
      return (
        <div className="flex items-start gap-2.5 rounded-lg border border-border bg-surface-sunken px-4 py-3.5">
          <IconeInfo className="mt-0.5 size-[18px] text-text-muted" />
          <div className="grid gap-1">
            <p className="font-semibold">{AVEU}</p>
            <p>
              Essayez de reformuler, ou consultez la{" "}
              <LienBibliotheque />.
            </p>
          </div>
        </div>
      );
    case "ecriture":
    case "repondu":
      return (
        <div className="grid gap-3 rounded-lg rounded-tl-sm border border-border bg-surface px-4 py-3.5">
          <h2 className="sr-only">Réponse</h2>
          {/* Du texte, jamais interprété : ni HTML, ni image, ni lien. */}
          <p className="text-reading wrap-anywhere whitespace-pre-wrap">{texte}</p>
          {etat === "repondu" && (
            <>
              <Sources sources={sources} />
              <Copier texte={texte.trim()} />
            </>
          )}
        </div>
      );
    default:
      return <Echec code={etat} />;
  }
}

/** Le clic sur une source arrive avec la story 4.6 : ici, rien n'a l'air d'un bouton. */
function Sources({ sources }: { sources: Source[] }) {
  return (
    <div className="grid gap-1.5 border-t border-border pt-3">
      <h3 className="text-small text-text-muted">Sources</h3>
      <ul className="grid gap-1.5">
        {sources.map(({ id, titre }) => (
          <li key={id} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-label">
            <span className="inline-flex items-center gap-1 text-small text-shared">
              <IconeGlobe className="size-3.5" />
              Partagé
            </span>
            <span className="min-w-0 wrap-anywhere">{titre}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Copier({ texte }: { texte: string }) {
  const [etat, setEtat] = useState<"copie" | "echec">();
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(texte);
      setEtat("copie");
    } catch {
      setEtat("echec");
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={copier} className={`${boutonDiscret} -ml-3.5`}>
        <IconeCopier />
        Copier la réponse
      </button>
      <span role="status" className="flex items-center gap-1 text-label">
        {etat === "copie" && (
          <span className="flex items-center gap-1 text-success">
            <IconeCoche />
            Réponse copiée
          </span>
        )}
        {etat === "echec" && "Impossible de copier. Sélectionnez le texte pour le copier."}
      </span>
    </div>
  );
}

const LienBibliotheque = () => (
  <Link href={BIBLIOTHEQUE} className={lien}>
    bibliothèque
  </Link>
);

/** Des messages simples. Les écrans complets arrivent avec la story 4.7. */
function Echec({ code }: { code: CodeErreur }) {
  switch (code) {
    case "QUOTA_ATTEINT":
      return (
        <EncadreInfo>
          Vous avez atteint la limite de 30 questions pour aujourd&apos;hui. Revenez demain. Vous
          pouvez toujours chercher dans la <LienBibliotheque />.
        </EncadreInfo>
      );
    case "PLAFOND_ATTEINT":
      return (
        <EncadreInfo>
          L&apos;assistant a atteint sa limite d&apos;utilisation pour aujourd&apos;hui. Il sera de
          nouveau disponible demain. Vous pouvez toujours chercher dans la <LienBibliotheque />.
        </EncadreInfo>
      );
    case "TROP_DE_QUESTIONS":
      return (
        <EncadreInfo>
          L&apos;assistant reçoit beaucoup de questions en ce moment. Votre question est conservée.
          Réessayez dans une minute.
        </EncadreInfo>
      );
    case "QUESTION_REFUSEE":
      return (
        <EncadreInfo>
          Votre question est trop longue. Raccourcissez-la pour l&apos;envoyer.
        </EncadreInfo>
      );
    case "SESSION_EXPIREE":
      return <EncadreInfo>Votre session a expiré. Reconnectez-vous.</EncadreInfo>;
    case "IA_INDISPONIBLE":
      return (
        <EncadreErreur>
          L&apos;assistant est indisponible pour le moment. Votre question est conservée. Vous
          pouvez aussi chercher dans la <LienBibliotheque />.
        </EncadreErreur>
      );
  }
}
