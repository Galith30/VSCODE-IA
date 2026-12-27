"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useLayoutEffect, useRef, useState } from "react";

import {
  CadreChamp,
  Champ,
  styleCase,
  useLiens,
  useSaisiePrecoce,
} from "@/components/champ";
import { BadgeVisibilite } from "@/components/documents/elements";
import {
  FormulaireCompte,
  type EtatFormulaire,
} from "@/components/formulaire-compte";
import { useMessageFlottant } from "@/components/message-flottant";
import { boutonSecondaire } from "@/components/styles";
import { BIBLIOTHEQUE, adresseConnexion, adresseDocument } from "@/lib/adresses";
import { EnvoiRefuse, envoyerDocument } from "@/lib/documents/envoyer";
import {
  ajouterMotCle,
  titreDuFichier,
  validerDocument,
  type ChampDocument,
  type ErreursDocument,
  type ReponseAjout,
} from "@/lib/documents/saisie";
import type { Categorie } from "@/lib/donnees/documents";
import { ouvrirPage } from "@/lib/ouvrir-page";

import { ChoixContenu, type EtatFichier, type Mode } from "./choix-contenu";
import { MotsCles } from "./mots-cles";

const LIBELLES: Record<ChampDocument, string> = {
  fichier: "Fichier",
  texte: "Texte",
  titre: "Titre",
  categorie: "Catégorie",
  motsCles: "Mots-clés (facultatif)",
};

const AJOUT_IMPOSSIBLE =
  "Impossible d'ajouter le document. Vérifiez votre connexion puis réessayez.";
/** La demande est partie, mais la réponse s'est perdue. */
const AJOUT_INCERTAIN =
  "Le serveur ne répond pas. Regardez dans la bibliothèque si votre document y est déjà, puis réessayez.";

type Props = { categories: Categorie[] };

/** Next.js garde la page quittée en mémoire : chaque visite repart d'une page vide. */
export function NouveauDocument({ categories }: Props) {
  const { bfcacheId } = useRouter();
  const [ajouts, setAjouts] = useState(0);
  return (
    <FormulaireDocument
      key={`${bfcacheId}-${ajouts}`}
      categories={categories}
      surAjout={() => setAjouts(ajouts + 1)}
    />
  );
}

function FormulaireDocument({
  categories,
  surAjout,
}: Props & { surAjout: () => void }) {
  const { push } = useRouter();
  const annoncer = useMessageFlottant();
  const affiche = useRef(false);
  useLayoutEffect(() => {
    affiche.current = true;
    return () => {
      affiche.current = false;
    };
  }, []);
  const [mode, setMode] = useState<Mode>("fichier");
  const [fichier, setFichier] = useState<EtatFichier>({ etat: "aucun" });
  const [envoi, setEnvoi] = useState<number | null>(null);
  const [titre, setTitre] = useState("");
  /** Le titre venu du dernier fichier : un titre tapé à la main n'est jamais remplacé. */
  const titreRempli = useRef("");
  const [texte, setTexte] = useState("");
  const [categorie, setCategorie] = useState("");
  const [motsCles, setMotsCles] = useState<string[]>([]);
  const [motTape, setMotTape] = useState("");

  const [etat, action, enCours] = useActionState(
    async (): Promise<EtatFormulaire<ChampDocument>> => {
      // Un mot tapé sans Entrée compte aussi.
      const complets = ajouterMotCle(motsCles, motTape);
      const importe = mode === "fichier";
      const lu = importe && fichier.etat === "pret" ? fichier.lu : null;
      const saisie = validerDocument({
        titre,
        texte: lu?.texte ?? texte,
        categorie,
        motsCles: complets.mots ?? motsCles,
      });
      const erreurs: ErreursDocument = {
        ...(saisie.ok ? {} : saisie.erreurs),
        ...(complets.erreur && { motsCles: complets.erreur }),
      };
      if (importe && !lu) {
        delete erreurs.texte;
        erreurs.fichier =
          ("erreur" in fichier && fichier.erreur) || "Choisissez un fichier.";
      }
      if (!saisie.ok || Object.keys(erreurs).length > 0) return { erreurs };

      let reponse: ReponseAjout;
      try {
        reponse = await envoyerDocument(saisie.donnees, lu, setEnvoi);
      } catch (erreur) {
        return {
          message: erreur instanceof EnvoiRefuse ? AJOUT_IMPOSSIBLE : AJOUT_INCERTAIN,
        };
      } finally {
        setEnvoi(null);
      }
      switch (reponse.etat) {
        case "ajoute":
          annoncer("Document ajouté.");
          // Parti ailleurs par le menu pendant l'envoi : on n'y revient pas.
          if (affiche.current) push(adresseDocument(reponse.id));
          surAjout();
          return {};
        case "refuse":
          if (lu && reponse.erreurs.fichier) {
            setFichier({
              etat: "refuse",
              nom: lu.nom,
              taille: lu.contenu.size,
              erreur: reponse.erreurs.fichier,
            });
          }
          return { erreurs: reponse.erreurs };
        case "session_expiree":
          return ouvrirPage(
            adresseConnexion({
              message: "session-expiree",
              retour: window.location.pathname,
            }),
          );
        case "panne":
          return { message: AJOUT_IMPOSSIBLE };
      }
    },
    {},
  );

  return (
    <div className="rounded-lg border border-border bg-surface p-4 shadow-flat md:p-6">
      <FormulaireCompte
        prefixe="document"
        etat={etat}
        action={action}
        enCours={enCours}
        libelles={LIBELLES}
        bouton="Ajouter le document"
        boutonEnCours={
          envoi === null
            ? "Envoi…"
            : envoi < 100
              ? `Envoi… ${envoi} %`
              : "Enregistrement…"
        }
        attendre={mode === "fichier" && fichier.etat === "lecture"}
        autreAction={
          <Link href={BIBLIOTHEQUE} className={boutonSecondaire}>
            Annuler
          </Link>
        }
      >
        <ChoixContenu
          mode={mode}
          onMode={setMode}
          fichier={fichier}
          onFichier={setFichier}
          onLu={({ nom }) => {
            const ancien = titreRempli.current;
            const propose = titreDuFichier(nom);
            titreRempli.current = propose;
            setTitre((actuel) =>
              !actuel.trim() || actuel === ancien ? propose : actuel,
            );
          }}
          erreur={etat.erreurs?.fichier}
          envoi={enCours ? (envoi ?? 0) : null}
          zoneTexte={
            <ZoneTexte
              value={texte}
              onValeur={setTexte}
              erreur={etat.erreurs?.texte}
            />
          }
        />
        <Champ
          id="document-titre"
          name="titre"
          libelle={LIBELLES.titre}
          type="text"
          autoComplete="off"
          value={titre}
          onValeur={setTitre}
          erreur={etat.erreurs?.titre}
        />
        <p className="flex flex-wrap items-center gap-2 text-text-muted">
          <BadgeVisibilite visibilite="partage" />
          Toute l&apos;équipe pourra lire ce document.
        </p>
        <ListeCategories
          categories={categories}
          value={categorie}
          onValeur={setCategorie}
          erreur={etat.erreurs?.categorie}
        />
        <MotsCles
          libelle={LIBELLES.motsCles}
          mots={motsCles}
          onMots={setMotsCles}
          saisie={motTape}
          onSaisie={setMotTape}
          erreur={etat.erreurs?.motsCles}
        />
      </FormulaireCompte>
    </div>
  );
}

type PropsCase = {
  value: string;
  onValeur: (valeur: string) => void;
  erreur?: string;
};

function ZoneTexte({ value, onValeur, erreur: recue }: PropsCase) {
  const aide = "Collez ici le texte à partager.";
  const element = useSaisiePrecoce<HTMLTextAreaElement>(value, onValeur);
  const { erreur, attributs } = useLiens({
    id: "document-texte",
    name: "texte",
    erreur: recue,
    aide,
  });
  return (
    <CadreChamp
      id={attributs.id}
      libelle={LIBELLES.texte}
      erreur={erreur}
      aide={aide}
    >
      <textarea
        {...attributs}
        ref={element}
        rows={12}
        value={value}
        onChange={(evenement) => onValeur(evenement.target.value)}
        className={`${styleCase} resize-y px-3 py-2.5`}
      />
    </CadreChamp>
  );
}

function ListeCategories({
  categories,
  value,
  onValeur,
  erreur: recue,
}: PropsCase & Props) {
  const element = useSaisiePrecoce<HTMLSelectElement>(value, onValeur);
  const { erreur, attributs } = useLiens({
    id: "document-categorie",
    name: "categorie",
    erreur: recue,
  });
  return (
    <CadreChamp id={attributs.id} libelle={LIBELLES.categorie} erreur={erreur}>
      <select
        {...attributs}
        ref={element}
        value={value}
        onChange={(evenement) => onValeur(evenement.target.value)}
        className={`${styleCase} min-h-11 px-3 md:min-h-10 md:max-w-xs`}
      >
        <option value="">Choisir…</option>
        {categories.map(({ id, nom }) => (
          <option key={id} value={id}>
            {nom}
          </option>
        ))}
      </select>
    </CadreChamp>
  );
}
