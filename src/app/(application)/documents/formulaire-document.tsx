"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useActionState,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  CadreChamp,
  Champ,
  styleCase,
  useLiens,
  useSaisiePrecoce,
} from "@/components/champ";
import { SignalerSaisie } from "@/components/champs-modifies";
import { BadgeVisibilite } from "@/components/documents/elements";
import {
  FormulaireCompte,
  type EtatFormulaire,
} from "@/components/formulaire-compte";
import { GardeSaisie } from "@/components/garde-saisie";
import { useMessageFlottant } from "@/components/message-flottant";
import { boutonSecondaire, lien } from "@/components/styles";
import { BIBLIOTHEQUE, adresseConnexion, adresseDocument } from "@/lib/adresses";
import { EnvoiRefuse, envoyerDocument } from "@/lib/documents/envoyer";
import { nomDuDocument } from "@/lib/documents/fichiers";
import {
  ajouterMotCle,
  titreDuFichier,
  validerModification,
  type ChampDocument,
  type ErreursDocument,
  type ReponseEnvoi,
} from "@/lib/documents/saisie";
import type { Categorie, DocumentComplet } from "@/lib/donnees/documents";
import { ouvrirPage } from "@/lib/ouvrir-page";

import {
  ChoixContenu,
  useRetenirFichiers,
  type EtatFichier,
  type Mode,
} from "./choix-contenu";
import { MotsCles } from "./mots-cles";

const LIBELLES: Record<ChampDocument, string> = {
  fichier: "Fichier",
  texte: "Texte",
  titre: "Titre",
  categorie: "Catégorie",
  motsCles: "Mots-clés (facultatif)",
};

/** `incertain` : la demande est partie, mais la réponse s'est perdue. */
const TEXTES = {
  ajout: {
    bouton: "Ajouter le document",
    reussi: "Document ajouté.",
    impossible:
      "Impossible d'ajouter le document. Vérifiez votre connexion puis réessayez.",
    incertain:
      "Le serveur ne répond pas. Regardez dans la bibliothèque si votre document y est déjà, puis réessayez.",
  },
  modification: {
    bouton: "Enregistrer les modifications",
    reussi: "Modifications enregistrées.",
    impossible:
      "Impossible d'enregistrer les modifications. Vérifiez votre connexion puis réessayez.",
    incertain:
      "Le serveur ne répond pas. Vos modifications sont peut-être déjà enregistrées. Réessayez.",
  },
};
const INTROUVABLE = "Ce contenu n'existe pas ou ne vous est pas accessible.";

type Props = {
  categories: Categorie[];
  /** Le document à modifier ; sans lui, c'est un ajout. */
  document?: Pick<
    DocumentComplet,
    | "id"
    | "titre"
    | "texte"
    | "format"
    | "nom_fichier"
    | "categorie"
    | "mots_cles"
  >;
};

/** Next.js garde la page quittée en mémoire : chaque visite repart de zéro. */
export function FormulaireDocument(props: Props) {
  const { bfcacheId } = useRouter();
  const [visite, setVisite] = useState(0);
  const aOublier = useRef(false);
  // Une fois la page quittée, pour ne pas vider le formulaire sous les yeux.
  useLayoutEffect(
    () => () => {
      if (!aOublier.current) return;
      aOublier.current = false;
      setVisite((actuelle) => actuelle + 1);
    },
    [],
  );
  return (
    <Formulaire
      key={`${bfcacheId}-${visite}`}
      {...props}
      recommencer={() => setVisite((actuelle) => actuelle + 1)}
      oublierEnPartant={() => {
        aOublier.current = true;
      }}
    />
  );
}

function Formulaire({
  categories,
  document,
  recommencer,
  oublierEnPartant,
}: Props & { recommencer: () => void; oublierEnPartant: () => void }) {
  const { push, replace, refresh } = useRouter();
  const textes = document ? TEXTES.modification : TEXTES.ajout;
  const formatActuel = document?.format;
  // Next.js garde les formulaires quittés, cachés dans la page : chacun a ses identifiants.
  const prefixe = document ? `document-${document.id}` : "document";
  useRetenirFichiers();
  const annoncer = useMessageFlottant();
  const affiche = useRef(false);
  useLayoutEffect(() => {
    affiche.current = true;
    return () => {
      affiche.current = false;
    };
  }, []);
  const [mode, setMode] = useState<Mode>(
    formatActuel === "texte" ? "texte" : "fichier",
  );
  const [fichier, setFichier] = useState<EtatFichier>({ etat: "aucun" });
  const [envoi, setEnvoi] = useState<number | null>(null);
  const [titre, setTitre] = useState(document?.titre ?? "");
  /** Le titre venu du dernier fichier, à distinguer d'un titre tapé à la main. */
  const titreRempli = useRef("");
  /** Le titre d'avant « Remplacer le fichier », pour pouvoir le reprendre. */
  const [ancienTitre, setAncienTitre] = useState<string | null>(null);
  // La lecture d'un gros PDF dure : le titre a pu changer entre-temps.
  const titres = useRef({ titre, ancienTitre });
  useLayoutEffect(() => {
    titres.current = { titre, ancienTitre };
  });
  const [texte, setTexte] = useState(
    formatActuel === "texte" ? document!.texte : "",
  );
  const [categorie, setCategorie] = useState(document?.categorie.id ?? "");
  const [motsCles, setMotsCles] = useState<string[]>(document?.mots_cles ?? []);
  const [motTape, setMotTape] = useState("");

  // Comparé au début : revenir à la valeur d'origine n'est pas un changement.
  const [depart] = useState({ titre, texte, categorie, motsCles });
  const modifie =
    titre !== depart.titre ||
    texte !== depart.texte ||
    categorie !== depart.categorie ||
    motsCles.join("\n") !== depart.motsCles.join("\n") ||
    motTape.trim() !== "" ||
    fichier.etat === "lecture" ||
    fichier.etat === "pret";

  const [etat, action, enCours] = useActionState(
    async (): Promise<EtatFormulaire<ChampDocument>> => {
      // Un mot tapé sans Entrée compte aussi.
      const complets = ajouterMotCle(motsCles, motTape);
      const importe = mode === "fichier";
      const lu = importe && fichier.etat === "pret" ? fichier.lu : null;
      // Un fichier qu'on ne remplace pas garde son texte : il n'est pas envoyé.
      const garde = importe && !!document && fichier.etat === "aucun" && !fichier.erreur;
      const saisie = validerModification({
        titre,
        texte: garde ? undefined : (lu?.texte ?? texte),
        categorie,
        motsCles: complets.mots ?? motsCles,
      });
      const erreurs: ErreursDocument = {
        ...(saisie.ok ? {} : saisie.erreurs),
        ...(complets.erreur && { motsCles: complets.erreur }),
      };
      if (importe && !lu && !garde) {
        delete erreurs.texte;
        erreurs.fichier =
          ("erreur" in fichier && fichier.erreur) || "Choisissez un fichier.";
      }
      if (!saisie.ok || Object.keys(erreurs).length > 0) return { erreurs };

      let reponse: ReponseEnvoi;
      try {
        reponse = await envoyerDocument(saisie.donnees, lu, setEnvoi, document?.id);
      } catch (erreur) {
        return {
          message: erreur instanceof EnvoiRefuse ? textes.impossible : textes.incertain,
        };
      } finally {
        setEnvoi(null);
      }
      switch (reponse.etat) {
        case "ajoute":
          annoncer(textes.reussi);
          // Parti ailleurs par le menu pendant l'envoi : on n'y revient pas.
          if (affiche.current) push(adresseDocument(reponse.id));
          recommencer();
          return {};
        case "modifie":
          annoncer(textes.reussi);
          if (affiche.current) {
            oublierEnPartant();
            // La flèche Retour ne ramène pas au formulaire, déjà enregistré.
            replace(adresseDocument(document!.id));
          } else {
            recommencer();
          }
          // Les pages gardées en mémoire montreraient l'ancienne version.
          refresh();
          return {};
        case "introuvable":
          return { message: INTROUVABLE };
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
          return { message: textes.impossible };
      }
    },
    {},
  );

  const zoneTexte = (
    <ZoneTexte
      id={`${prefixe}-texte`}
      value={texte}
      onValeur={setTexte}
      erreur={etat.erreurs?.texte}
    />
  );

  return (
    <div className="rounded-lg border border-border bg-surface p-4 shadow-flat md:p-6">
      {/* Pendant l'envoi, quitter n'annule rien : dire « perdues » serait faux. */}
      <GardeSaisie actif={modifie && !enCours} onQuitter={oublierEnPartant} />
      <FormulaireCompte
        prefixe={prefixe}
        etat={etat}
        action={action}
        enCours={enCours}
        libelles={LIBELLES}
        bouton={textes.bouton}
        boutonEnCours={
          envoi === null
            ? "Envoi…"
            : envoi < 100
              ? `Envoi… ${envoi} %`
              : "Enregistrement…"
        }
        attendre={mode === "fichier" && fichier.etat === "lecture"}
        autreAction={
          <Link
            href={document ? adresseDocument(document.id) : BIBLIOTHEQUE}
            className={boutonSecondaire}
          >
            Annuler
          </Link>
        }
      >
        {formatActuel === "texte" ? (
          zoneTexte
        ) : (
          <ChoixContenu
            id={`${prefixe}-fichier`}
            mode={mode}
            onMode={setMode}
            actuel={document && nomDuDocument(document)}
            fichier={fichier}
            onFichier={(suivant) => {
              setFichier(suivant);
              // « Retirer » : l'ancien fichier reste, son titre aussi.
              if (suivant.etat !== "aucun" || ancienTitre === null) return;
              if (titre === titreRempli.current) setTitre(ancienTitre);
              setAncienTitre(null);
            }}
            onLu={({ nom }) => {
              const ancien = titreRempli.current;
              const propose = titreDuFichier(nom);
              titreRempli.current = propose;
              if (document) {
                // Un titre tapé entre deux fichiers devient le titre à reprendre.
                const { titre, ancienTitre } = titres.current;
                const garde =
                  ancienTitre === null || titre !== ancien ? titre : ancienTitre;
                // Le même nom que le titre : rien n'a changé, rien à reprendre.
                setAncienTitre(garde === propose ? null : garde);
                setTitre(propose);
                return;
              }
              setTitre((actuel) =>
                !actuel.trim() || actuel === ancien ? propose : actuel,
              );
            }}
            erreur={etat.erreurs?.fichier}
            envoi={enCours ? (envoi ?? 0) : null}
            zoneTexte={zoneTexte}
          />
        )}
        <Champ
          id={`${prefixe}-titre`}
          name="titre"
          libelle={LIBELLES.titre}
          type="text"
          autoComplete="off"
          value={titre}
          onValeur={setTitre}
          erreur={etat.erreurs?.titre}
        />
        {document && (
          <TitreRemplace
            ancien={ancienTitre === titre ? null : ancienTitre}
            onReprendre={(ancien) => {
              setTitre(ancien);
              setAncienTitre(null);
              window.document.getElementById(`${prefixe}-titre`)?.focus();
            }}
          />
        )}
        <p className="flex flex-wrap items-center gap-2 text-text-muted">
          <BadgeVisibilite visibilite="partage" />
          Toute l&apos;équipe {document ? "peut" : "pourra"} lire ce document.
        </p>
        <ListeCategories
          id={`${prefixe}-categorie`}
          categories={categories}
          value={categorie}
          onValeur={setCategorie}
          erreur={etat.erreurs?.categorie}
        />
        <MotsCles
          id={`${prefixe}-motsCles`}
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

/** Après « Remplacer le fichier » : dit que le titre a changé, et permet d'annuler. */
function TitreRemplace({
  ancien,
  onReprendre,
}: {
  ancien: string | null;
  onReprendre: (ancien: string) => void;
}) {
  // Un clic n'est pas une saisie : l'erreur du titre doit s'effacer aussi.
  const signaler = useContext(SignalerSaisie);
  return (
    // Toujours présent : les lecteurs d'écran n'annoncent que ses changements.
    <div role="status" className="empty:hidden">
      {ancien !== null && (
        <div className="flex flex-wrap items-center gap-x-3 rounded-md border border-ai-border bg-ai-soft px-3 py-1 md:py-2">
          <p className="py-1">Le titre a pris le nom du nouveau fichier.</p>
          <button
            type="button"
            onClick={() => {
              signaler("titre");
              onReprendre(ancien);
            }}
            className={lien}
          >
            Reprendre l&apos;ancien titre
          </button>
        </div>
      )}
    </div>
  );
}

type PropsCase = {
  id: string;
  value: string;
  onValeur: (valeur: string) => void;
  erreur?: string;
};

function ZoneTexte({ id, value, onValeur, erreur: recue }: PropsCase) {
  const aide = "Collez ici le texte à partager.";
  const element = useSaisiePrecoce<HTMLTextAreaElement>(value, onValeur);
  const { erreur, attributs } = useLiens({
    id,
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
  id,
  categories,
  value,
  onValeur,
  erreur: recue,
}: PropsCase & Pick<Props, "categories">) {
  const element = useSaisiePrecoce<HTMLSelectElement>(value, onValeur);
  const { erreur, attributs } = useLiens({
    id,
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
        {categories.map((categorie) => (
          <option key={categorie.id} value={categorie.id}>
            {categorie.nom}
          </option>
        ))}
      </select>
    </CadreChamp>
  );
}
