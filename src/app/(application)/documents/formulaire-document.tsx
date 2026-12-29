"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useActionState,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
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
import { useEspaceStable } from "@/components/espace/contexte-espace";
import {
  GardePersonnel,
  usePersonnelVisible,
} from "@/components/espace/garde-personnel";
import {
  FormulaireCompte,
  type EtatFormulaire,
} from "@/components/formulaire-compte";
import { GardeSaisie } from "@/components/garde-saisie";
import { useMessageFlottant } from "@/components/message-flottant";
import { boutonSecondaire, lien } from "@/components/styles";
import {
  BIBLIOTHEQUE,
  ESPACE,
  adresseConnexion,
  adresseDocument,
} from "@/lib/adresses";
import { EnvoiRefuse, envoyerDocument } from "@/lib/documents/envoyer";
import { nomDuDocument } from "@/lib/documents/fichiers";
import {
  ajouterMotCle,
  titreDuFichier,
  validerModification,
  type ChampDocument,
  type ErreursDocument,
  type ReponseEnvoi,
  type Visibilite,
} from "@/lib/documents/saisie";
import type { Categorie, DocumentComplet } from "@/lib/donnees/documents";
import { ouvrirPage } from "@/lib/ouvrir-page";

import {
  ChoixContenu,
  useRetenirFichiers,
  type EtatFichier,
  type Mode,
} from "./choix-contenu";
import { ChoixVisibilite } from "./choix-visibilite";
import { MotsCles } from "./mots-cles";

const LIBELLES: Record<ChampDocument, string> = {
  fichier: "Fichier",
  texte: "Texte",
  titre: "Titre",
  visibilite: "Visibilité",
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
      "Le serveur ne répond pas. Regardez dans la bibliothèque, ou dans votre espace personnel, si votre document y est déjà, puis réessayez.",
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
const VERROUILLE =
  "Votre espace personnel s'est verrouillé avant l'enregistrement : rien n'a été enregistré. Réessayez.";
const SANS_ERREUR: EtatFormulaire<ChampDocument> = {};
const INTROUVABLE = "Ce contenu n'existe pas ou ne vous est pas accessible.";

type Props = {
  categories: Categorie[];
  /** Pour un ajout : le choix déjà coché, ou `null` pour laisser choisir. */
  visibiliteDemandee?: Visibilite | null;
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
    | "visibilite"
  >;
};

/** Next.js garde la page quittée en mémoire : chaque visite repart de zéro. */
export function FormulaireDocument(props: Props) {
  const { bfcacheId } = useRouter();
  const [visite, setVisite] = useState(0);
  const aOublier = useRef(false);
  /** Une saisie que personne n'a accepté de perdre, ou un envoi en cours. */
  const aGarderRef = useRef(false);
  const ajout = !props.document;
  // Une fois la page quittée, pour ne pas vider le formulaire sous les yeux. Un ajout
  // sans saisie repart aussi de zéro : sinon, la flèche Retour ramènerait « Partagé »,
  // choisi à la main, sur un formulaire ouvert depuis l'espace personnel.
  useLayoutEffect(
    () => () => {
      if (!aOublier.current && (!ajout || aGarderRef.current)) return;
      aOublier.current = false;
      setVisite((actuelle) => actuelle + 1);
    },
    [ajout],
  );
  return (
    <Formulaire
      // Avec la visibilité : Next.js donne parfois le numéro de la nouvelle visite
      // avant ses données, et le choix de départ n'est lu qu'une fois.
      key={`${bfcacheId}-${visite}-${props.visibiliteDemandee}`}
      {...props}
      recommencer={() => setVisite((actuelle) => actuelle + 1)}
      oublierEnPartant={() => {
        aOublier.current = true;
      }}
      aGarderRef={aGarderRef}
    />
  );
}

function Formulaire({
  categories,
  visibiliteDemandee = null,
  document,
  recommencer,
  oublierEnPartant,
  aGarderRef,
}: Props & {
  recommencer: () => void;
  oublierEnPartant: () => void;
  aGarderRef: RefObject<boolean>;
}) {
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
  // Ne change plus une fois le document ajouté (INV-4).
  const [visibilite, setVisibilite] = useState(
    document ? document.visibilite : visibiliteDemandee,
  );
  const personnel = visibilite === "personnel";
  const { relire } = useEspaceStable();
  const lecture = useRef<AbortController>(null);
  // La page quittée, la lecture en cours s'arrête.
  useEffect(() => () => lecture.current?.abort(), []);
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
        motsCles: complets.mots ?? motsCles,
        ...(personnel ? { visibilite: "personnel" } : { categorie }),
      });
      const erreurs: ErreursDocument = {
        ...(saisie.ok ? {} : saisie.erreurs),
        ...(complets.erreur && { motsCles: complets.erreur }),
      };
      if (!visibilite) {
        delete erreurs.categorie;
        erreurs.visibilite = "Choisissez « Partagé » ou « Personnel ».";
      }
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
        case "verrouille":
          // L'écran se masque et demande le code ; la saisie, elle, est gardée.
          void relire();
          return { message: VERROUILLE };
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
              retour: window.location.pathname + window.location.search,
            }),
          );
        case "panne":
          return { message: textes.impossible };
      }
    },
    {},
  );

  useLayoutEffect(() => {
    aGarderRef.current = modifie || enCours;
  }, [aGarderRef, modifie, enCours]);

  const masque = !usePersonnelVisible() && personnel;
  // Les erreurs d'avant le masquage, peut-être déjà corrigées, ne reviennent pas.
  const [etaitMasque, setEtaitMasque] = useState(masque);
  const [etatOublie, setEtatOublie] = useState<typeof etat>();
  // Sauf « s'est verrouillé avant l'enregistrement », à lire une fois, après le code.
  const [etatRevenu, setEtatRevenu] = useState<typeof etat>();
  if (masque !== etaitMasque) {
    setEtaitMasque(masque);
    if (!masque) setEtatRevenu(etat);
    else if (etat.message !== VERROUILLE || etat === etatRevenu) {
      setEtatOublie(etat);
    }
  }
  const etatAffiche = etat === etatOublie ? SANS_ERREUR : etat;
  const curseur = useRef<Curseur>(null);
  useReprendre(curseur, masque, etatAffiche.message !== undefined);

  const zoneTexte = (
    <ZoneTexte
      id={`${prefixe}-texte`}
      aide={
        personnel
          ? "Collez ici le texte du dossier."
          : visibilite
            ? "Collez ici le texte à partager."
            : "Collez ici le texte."
      }
      value={texte}
      onValeur={setTexte}
      erreur={etatAffiche.erreurs?.texte}
    />
  );

  return (
    <div
      onFocus={({ target: { id } }) => {
        if (id) curseur.current = { id, debut: null, fin: null };
      }}
      className="rounded-lg border border-border bg-surface p-4 shadow-flat md:p-6"
    >
      {/* Pendant l'envoi, quitter n'annule rien : dire « perdues » serait faux. */}
      <GardeSaisie actif={modifie && !enCours} onQuitter={oublierEnPartant} />
      {/* Masquée, la saisie n'est plus dans la page : elle reste dans cet onglet. */}
      <GardePersonnel
        actif={personnel}
        message="Votre espace personnel est verrouillé. Votre saisie est masquée : vous la retrouverez en l'ouvrant."
      >
        {/* Avant le formulaire : il doit encore être dans la page. */}
        <RetenirCurseur curseurRef={curseur} />
        <FormulaireCompte
          prefixe={prefixe}
          etat={etatAffiche}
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
              href={
                document
                  ? adresseDocument(document.id)
                  : personnel
                    ? ESPACE
                    : BIBLIOTHEQUE
              }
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
              lectureRef={lecture}
              erreur={etatAffiche.erreurs?.fichier}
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
            erreur={etatAffiche.erreurs?.titre}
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
          {document ? (
            <p className="flex flex-wrap items-center gap-2 text-text-muted">
              <BadgeVisibilite visibilite={document.visibilite} />
              {personnel
                ? "Un document personnel ne peut jamais être partagé."
                : "Toute l'équipe peut lire ce document."}
            </p>
          ) : (
            <ChoixVisibilite
              id={`${prefixe}-visibilite`}
              visibilite={visibilite}
              onVisibilite={setVisibilite}
              erreur={etatAffiche.erreurs?.visibilite}
            />
          )}
          {personnel ? (
            <div className="grid gap-1.5">
              <p className="text-label">{LIBELLES.categorie}</p>
              <p>Dossiers clients</p>
            </div>
          ) : visibilite && (
            <ListeCategories
              id={`${prefixe}-categorie`}
              categories={categories}
              value={categorie}
              onValeur={setCategorie}
              erreur={etatAffiche.erreurs?.categorie}
            />
          )}
          <MotsCles
            id={`${prefixe}-motsCles`}
            libelle={LIBELLES.motsCles}
            mots={motsCles}
            onMots={setMotsCles}
            saisie={motTape}
            onSaisie={setMotTape}
            erreur={etatAffiche.erreurs?.motsCles}
          />
        </FormulaireCompte>
      </GardePersonnel>
    </div>
  );
}

/** Le dernier champ utilisé, et la place du curseur dans ce champ. */
type Curseur = { id: string; debut: number | null; fin: number | null };

/** Note la place du curseur juste avant que la saisie quitte la page. */
function RetenirCurseur({ curseurRef }: { curseurRef: RefObject<Curseur | null> }) {
  useLayoutEffect(
    () => () => {
      const { id } = curseurRef.current ?? {};
      const champ = id && window.document.getElementById(id);
      if (!champ) return;
      const { selectionStart = null, selectionEnd = null } =
        champ as HTMLInputElement;
      curseurRef.current = { id, debut: selectionStart, fin: selectionEnd };
    },
    [curseurRef],
  );
  return null;
}

/**
 * La saisie démasquée, rend le curseur au dernier champ utilisé, au même endroit.
 * `message` : un message attend en haut du formulaire, et prend déjà le focus.
 */
function useReprendre(
  curseur: RefObject<Curseur | null>,
  masque: boolean,
  message: boolean,
) {
  const attend = useRef(false);
  useEffect(() => {
    if (masque) {
      attend.current = true;
      return;
    }
    if (!attend.current) return;
    attend.current = false;
    if (message || !curseur.current) return;
    const { id, debut, fin } = curseur.current;
    const champ = window.document.getElementById(id);
    champ?.focus();
    if (
      debut !== null &&
      (champ instanceof HTMLInputElement || champ instanceof HTMLTextAreaElement)
    ) {
      champ.setSelectionRange(debut, fin);
    }
  }, [curseur, masque, message]);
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

function ZoneTexte({
  id,
  value,
  onValeur,
  erreur: recue,
  aide,
}: PropsCase & { aide: string }) {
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
