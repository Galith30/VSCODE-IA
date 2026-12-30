import "server-only";

import { cache } from "react";
import { z } from "zod";

import { formaterJour, formaterMoment } from "@/lib/dates";
import {
  TYPES_FICHIER,
  nomDuDocument,
  type FormatFichier,
} from "@/lib/documents/fichiers";
import { NOMBRE_MAX, type Filtres } from "@/lib/documents/filtres";
import type { SaisieDocument, SaisieModification } from "@/lib/documents/saisie";
import { A_PREPARER, type Statut } from "@/lib/documents/statut";
import { vecteurDeRecherche } from "@/lib/ia/chercher";
import { SEUIL_RESSEMBLANCE } from "@/lib/ia/reglages";
import { createClient } from "@/lib/supabase/server";

import { lireEspace } from "./espace";
import { noterEchecBase, noterEchecFichier } from "./journal";
import { lireStatuts } from "./preparation";

/** L'espace de stockage privé, créé par la migration 0007. */
const ESPACE_FICHIERS = "documents";
/** Le lien de téléchargement ne marche plus après 60 secondes. */
const DUREE_LIEN = 60;

const schemaCategorie = z.object({ id: z.string(), nom: z.string() });

/** `quand` est la date d'ajout. Les dates sont prêtes à afficher, à l'heure de Paris. */
const schemaResume = z.object({
  id: z.string(),
  titre: z.string(),
  auteur: z.string(),
  categorie: schemaCategorie,
  visibilite: z.enum(["partage", "personnel"]),
  ajoute_le: z.string(),
  /** Vide si le document n'a jamais été modifié, ou avant la migration 0012. */
  modifie_le: z.string().nullish(),
  /** Montre « Modifier » et « Supprimer ». C'est la base qui protège (0011). */
  modifiable: z.boolean(),
  format: z.enum(["texte", "txt", "md", "pdf"]),
});
const formaterDates = <D extends { ajoute_le: string; modifie_le?: string | null }>({
  ajoute_le,
  modifie_le,
  ...reste
}: D) => ({
  ...reste,
  quand: formaterMoment(ajoute_le),
  modifie_le: modifie_le ? formaterJour(modifie_le) : null,
});

const schemaListe = z.object({
  total_partages: z.number(),
  total: z.number(),
  documents: z.array(schemaResume.transform(formaterDates)),
});
const schemaDossiers = schemaListe.omit({ total_partages: true });
/** Un passage du texte, en morceaux : `trouve` dit lesquels surligner. */
const schemaExtrait = z
  .array(z.object({ texte: z.string(), trouve: z.boolean() }))
  // La base rend chaque mot à part : ce qui n'est pas surligné est recollé.
  .transform((morceaux) => {
    const recolles: typeof morceaux = [];
    for (const morceau of morceaux) {
      const dernier = recolles.at(-1);
      if (dernier && !dernier.trouve && !morceau.trouve) dernier.texte += morceau.texte;
      else recolles.push({ ...morceau });
    }
    return recolles;
  });
const schemaResultats = schemaListe.extend({
  documents: z.array(
    schemaResume
      // Vides quand la base a déjà passé 3 secondes sur les premiers résultats.
      .extend({
        titre_trouve: schemaExtrait.nullable(),
        mots_cles_trouves: schemaExtrait.nullable(),
        extrait: schemaExtrait.nullable(),
      })
      .transform(formaterDates),
  ),
});
const schemaDocument = schemaResume
  .extend({
    texte: z.string(),
    /** Vide pour un texte collé, et pour un fichier ajouté avant la migration 0009. */
    nom_fichier: z.string().nullable(),
    mots_cles: z.array(z.string()),
    /** Vide si son compte a été supprimé depuis. */
    modifie_par: z.string().nullable(),
  })
  .transform(formaterDates);

export type Categorie = z.infer<typeof schemaCategorie>;
export type Extrait = z.infer<typeof schemaExtrait>;
type AvecStatut = {
  /** La préparation pour l'IA. Absent : lecture impossible. */
  statut?: Statut;
};
export type ResumeDocument = z.infer<typeof schemaListe>["documents"][number] & AvecStatut & {
  /** Seulement après une recherche : où sont les mots cherchés. */
  titre_trouve?: Extrait | null;
  mots_cles_trouves?: Extrait | null;
  extrait?: Extrait | null;
};
/** `secours` : la recherche par le sens était demandée, mais l'IA ne pouvait pas servir. */
export type ModeRecherche = "sens" | "mots" | "secours";
/** Ce que reçoit la recherche dans l'espace personnel. */
export type ReponseRecherche =
  | { etat: "trouve"; total: number; documents: ResumeDocument[]; mode: ModeRecherche }
  | { etat: "verrouille" | "session_expiree" | "panne" };
export type DocumentComplet = z.infer<typeof schemaDocument> & AvecStatut;

/** Absent et interdit donnent la même réponse. */
export type LectureDocument =
  | { etat: "lu"; document: DocumentComplet }
  /** À la personne connectée, mais son espace personnel n'est pas ouvert. */
  | { etat: "verrouille" }
  | { etat: "introuvable" }
  | { etat: "panne" };
/** Ce que reçoit le volet de lecture. */
export type ReponseLecture = LectureDocument | { etat: "session_expiree" };

/** Sans les statuts, la liste reste utilisable : un échec ne la fait pas échouer. */
async function ajouterStatuts<D extends { id: string }>(
  documents: D[],
): Promise<(D & AvecStatut)[]> {
  const statuts = await lireStatuts(documents.map(({ id }) => id));
  if (!statuts) return documents;
  // Un document visible sans statut n'a jamais été présenté à l'IA.
  return documents.map((document) => ({
    ...document,
    statut: statuts[document.id] ?? A_PREPARER,
  }));
}

async function completer<L extends { documents: { id: string }[] }>(
  liste: L | undefined,
) {
  if (!liste) return null;
  const documents: (L["documents"][number] & AvecStatut)[] = await ajouterStatuts(
    liste.documents,
  );
  return { ...liste, documents };
}

/** Celles qu'un document partagé peut recevoir. Rend `null` en cas d'échec. */
export async function listerCategories(): Promise<Categorie[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, nom")
    .eq("reservee", false);
  if (error) {
    noterEchecBase("lister les catégories", error.code);
    return null;
  }
  return trierParNom(z.array(schemaCategorie).safeParse(data).data ?? null);
}

/** L'ordre du français : « Événements » avant « Facturation ». */
export const trierParNom = <T extends { nom: string }>(liste: T[] | null) =>
  liste && liste.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));

type Portee = "partage" | "personnel";

/** Les mots cherchés ne sont écrits dans aucun journal. */
async function interroger(fonction: string, parametres: object) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc(fonction, parametres);
  if (error) {
    noterEchecBase(fonction, error.code);
    return null;
  }
  if (data === null) return "VERROUILLE";
  return completer(schemaResultats.safeParse(data).data);
}

const enParametres = (
  portee: Portee,
  { recherche, categorie, lesMiens, nombre }: Filtres,
) => ({
  p_recherche: recherche,
  p_portee: portee,
  p_categorie: categorie,
  p_les_miens: lesMiens,
  p_nombre: nombre,
});

/**
 * La recherche par le sens, ou par mots exacts si l'IA ne peut pas servir (AD-8). La base
 * applique les droits avant toute comparaison, et la portée ne mélange jamais les documents
 * partagés et les dossiers personnels.
 */
async function chercher(portee: Portee, filtres: Filtres) {
  const vecteur = await vecteurDeRecherche(filtres.recherche, portee);
  if (vecteur === "VERROUILLE") return vecteur;
  if (vecteur) {
    const proches = await interroger("trouver_documents", {
      ...enParametres(portee, filtres),
      p_vecteur: JSON.stringify(vecteur),
      p_seuil: SEUIL_RESSEMBLANCE,
    });
    if (proches === "VERROUILLE") return proches;
    if (proches) return { ...proches, mode: "sens" as ModeRecherche };
  }
  const exacts = await interroger("chercher_documents", enParametres(portee, filtres));
  return exacts && exacts !== "VERROUILLE"
    ? { ...exacts, mode: "secours" as ModeRecherche }
    : exacts;
}

/** Dans mes dossiers personnels. Verrouillé : ni titre, ni nombre. */
export async function chercherDossiers(recherche: string) {
  return chercher("personnel", {
    recherche,
    categorie: null,
    lesMiens: false,
    nombre: NOMBRE_MAX,
  });
}

/** Les documents partagés qui ressemblent à la recherche. `null` en cas d'échec. */
export async function chercherPartages(filtres: Filtres) {
  const resultats = await chercher("partage", filtres);
  return resultats === "VERROUILLE" ? null : resultats;
}

/**
 * Les documents partagés, du plus récent au plus ancien, ou ceux qui contiennent les
 * mots cherchés. Sans IA. `null` en cas d'échec.
 */
export async function listerDocuments(filtres: Filtres) {
  if (filtres.statut || filtres.recherche) {
    const parametres = enParametres("partage", filtres);
    const resultats = await (filtres.statut
      ? interroger("trouver_documents", { ...parametres, p_statut: filtres.statut })
      : interroger("chercher_documents", parametres));
    return resultats === "VERROUILLE" ? null : resultats;
  }
  const { categorie, lesMiens, nombre } = filtres;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lister_documents", {
    p_categorie: categorie,
    p_les_miens: lesMiens,
    p_nombre: nombre,
  });
  if (error) {
    noterEchecBase("lister_documents", error.code);
    return null;
  }
  return completer(schemaListe.safeParse(data).data);
}

/**
 * Les documents partagés que l'administrateur peut préparer : jamais préparés, en erreur,
 * ou arrêtés en route. Aucun dossier personnel, pas même un nombre. `null` en cas d'échec.
 */
export async function listerAPreparer(): Promise<string[] | null> {
  const supabase = await createClient();
  const arretee = new Date(Date.now() - 2 * 60_000).toISOString();
  const { data, error } = await supabase
    .from("documents")
    .select("id")
    .eq("visibilite", "partage")
    .or(
      `statut.is.null,statut.eq.erreur,and(statut.eq.en_preparation,signale_le.lt.${arretee})`,
    )
    // Ceux qui ont échoué en dernier : un document toujours refusé ne bloque pas les autres.
    .order("statut", { nullsFirst: true })
    .order("ajoute_le", { ascending: false });
  if (error) {
    noterEchecBase("lister les documents à préparer", error.code);
    return null;
  }
  return data.map(({ id }: { id: string }) => id);
}

/** Les dossiers personnels de la personne connectée. Verrouillé : ni titre, ni nombre. */
export async function listerDossiers(
  nombre: number,
) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lister_dossiers_personnels", {
    p_nombre: nombre,
  });
  if (error) {
    noterEchecBase("lister_dossiers_personnels", error.code);
    return null;
  }
  if (data === null) return "VERROUILLE";
  return completer(schemaDossiers.safeParse(data).data);
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * Pourquoi la base ne rend pas ce document. Elle répond « verrouillé » seulement à
 * son auteur ; pour toute autre personne, il n'existe pas (AD-3).
 */
async function expliquerAbsence(
  supabase: Supabase,
  id: string,
): Promise<"verrouille" | "introuvable" | "panne"> {
  const { data, error } = await supabase.rpc("document_verrouille", { p_id: id });
  if (error) {
    noterEchecBase("document_verrouille", error.code);
    return "panne";
  }
  return data === true ? "verrouille" : "introuvable";
}

/** `cache` : une seule lecture pour le titre de l'onglet et la page. */
export const lireDocument = cache(
  async (id: string): Promise<LectureDocument> => {
    if (!z.uuid().safeParse(id).success) return { etat: "introuvable" };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("lire_document", { p_id: id });
    if (error) {
      noterEchecBase("lire_document", error.code);
      return { etat: "panne" };
    }
    if (data === null) return { etat: await expliquerAbsence(supabase, id) };
    const lu = schemaDocument.safeParse(data);
    if (!lu.success) return { etat: "panne" };
    const [document] = await ajouterStatuts([lu.data]);
    return { etat: "lu", document };
  },
);

export type FichierRecu = {
  /** La personne connectée. Pour un ajout, le fichier va dans son dossier. */
  auteur: string;
  /** Il peut remplacer le fichier d'un document partagé d'une autre personne. */
  administrateur: boolean;
  format: FormatFichier;
  /** Le nom d'origine, déjà nettoyé. */
  nom: string;
  octets: ArrayBuffer;
};

/** Rend le nom du fichier déposé, ou `null` en cas d'échec. */
async function deposerFichier(
  supabase: Supabase,
  { auteur, format, octets }: Omit<FichierRecu, "administrateur">,
): Promise<string | null> {
  const fichier = `${auteur}/${crypto.randomUUID()}.${format}`;
  const { error } = await supabase.storage
    .from(ESPACE_FICHIERS)
    .upload(fichier, octets, { contentType: TYPES_FICHIER[format] });
  if (!error) return fichier;
  noterEchecFichier("déposer un fichier", error.status);
  return null;
}

/**
 * Efface un fichier qu'aucun document n'utilise plus. Un échec ne gêne pas la
 * personne : sans document, ce fichier n'est déjà plus lisible (AD-7). Il est
 * seulement noté. La base refuse d'effacer un fichier encore utilisé.
 */
async function effacerFichier(supabase: Supabase, fichier: string) {
  const { data, error } = await supabase.storage
    .from(ESPACE_FICHIERS)
    .remove([fichier]);
  // Sans le droit d'effacer, Supabase ne signale rien : la liste est vide.
  if (error || data.length === 0) {
    noterEchecFichier("effacer un fichier", error?.status);
  }
}

/**
 * L'auteur, la date et l'espace sont écrits par la base. Le fichier part d'abord :
 * si le document échoue ensuite, personne ne peut lire ce fichier. Celui d'un dossier
 * personnel est effacé aussitôt.
 */
export async function ajouterDocument(
  { titre, texte, categorie, motsCles, visibilite }: SaisieDocument,
  recu: FichierRecu | null,
): Promise<
  { id: string } | "CATEGORIE_REFUSEE" | "VERROUILLE" | "ERREUR_INTERNE"
> {
  const supabase = await createClient();
  if (recu && visibilite) {
    // Avant d'envoyer 20 Mo : l'espace est-il bien ouvert ?
    const { etat } = await lireEspace();
    if (etat === "panne") return "ERREUR_INTERNE";
    if (etat !== "ouvert") return "VERROUILLE";
  }
  const fichier = recu && (await deposerFichier(supabase, recu));
  if (recu && !fichier) return "ERREUR_INTERNE";
  const { data, error } = await supabase
    .from("documents")
    .insert({
      titre,
      texte,
      categorie_id: categorie,
      mots_cles: motsCles,
      ...(visibilite && { visibilite }),
      ...(recu && { format: recu.format, fichier, nom_fichier: recu.nom }),
    })
    .select("id")
    .single<{ id: string }>();
  if (!error) return { id: data.id };
  if (visibilite && fichier) await effacerFichier(supabase, fichier);
  // La règle d'accès refuse un dossier personnel quand l'espace n'est pas ouvert.
  if (visibilite && error.code === "42501") return "VERROUILLE";
  // Catégorie supprimée entre-temps, ou réservée aux documents personnels.
  if (error.code === "23503") return "CATEGORIE_REFUSEE";
  noterEchecBase("ajouter un document", error.code);
  return "ERREUR_INTERNE";
}

const ABSENCES = {
  introuvable: "INTROUVABLE",
  verrouille: "VERROUILLE",
  panne: "ERREUR_INTERNE",
} as const;

/**
 * Change un document. La base refuse celui d'une autre personne, sauf un document
 * partagé à l'administrateur. L'auteur ne change pas : le fichier reste dans son dossier.
 * Avec `recu`, le nouveau fichier part d'abord, et l'ancien n'est effacé qu'une fois
 * remplacé : un échec laisse toujours le document entier.
 */
export async function modifierDocument(
  id: string,
  { titre, texte, categorie, motsCles }: SaisieModification,
  recu: FichierRecu | null,
): Promise<
  "MODIFIE" | "INTROUVABLE" | "VERROUILLE" | "CATEGORIE_REFUSEE" | "ERREUR_INTERNE"
> {
  if (!z.uuid().safeParse(id).success) return "INTROUVABLE";
  const supabase = await createClient();

  let ancien: string | null = null;
  let nouveau: string | null = null;
  if (recu) {
    // Avant d'envoyer 20 Mo : cette personne peut-elle modifier ce document ?
    const { data, error } = await supabase
      .from("documents")
      .select("fichier, auteur_id")
      .eq("id", id)
      .maybeSingle<{ fichier: string | null; auteur_id: string }>();
    if (error) {
      noterEchecBase("trouver le fichier à remplacer", error.code);
      return "ERREUR_INTERNE";
    }
    const permis = data?.auteur_id === recu.auteur || recu.administrateur;
    if (!data?.fichier || !permis) {
      return ABSENCES[await expliquerAbsence(supabase, id)];
    }
    ancien = data.fichier;
    nouveau = await deposerFichier(supabase, { ...recu, auteur: data.auteur_id });
    if (!nouveau) return "ERREUR_INTERNE";
  }

  let demande = supabase
    .from("documents")
    .update({
      titre,
      categorie_id: categorie,
      mots_cles: motsCles,
      ...(texte !== undefined && { texte }),
      ...(recu && {
        format: recu.format,
        fichier: nouveau,
        nom_fichier: recu.nom,
      }),
    })
    .eq("id", id);
  // Remplacé ailleurs entre-temps, le fichier n'est plus celui qu'on allait effacer.
  if (ancien) demande = demande.eq("fichier", ancien);
  // Le texte d'un fichier ne change qu'avec lui.
  else if (texte !== undefined) demande = demande.eq("format", "texte");
  const { data, error } = await demande.select("id").maybeSingle();

  if (!error && data) {
    if (ancien) await effacerFichier(supabase, ancien);
    return "MODIFIE";
  }
  if (nouveau) await effacerFichier(supabase, nouveau);
  if (error?.code === "23503") return "CATEGORIE_REFUSEE";
  if (!error) {
    const absence = await expliquerAbsence(supabase, id);
    // Avec un fichier, « introuvable » : il a été remplacé ailleurs entre-temps.
    if (!recu || absence !== "introuvable") return ABSENCES[absence];
  }
  noterEchecBase("modifier un document", error?.code);
  return "ERREUR_INTERNE";
}

/** « Changer de catégorie », dans l'administration : un document partagé seulement. */
export async function changerCategorie(
  id: string,
  categorie: string,
): Promise<"MODIFIE" | "INTROUVABLE" | "CATEGORIE_REFUSEE" | "ERREUR_INTERNE"> {
  if (!z.uuid().safeParse(id).success) return "INTROUVABLE";
  if (!z.uuid().safeParse(categorie).success) return "CATEGORIE_REFUSEE";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .update({ categorie_id: categorie })
    .eq("id", id)
    .eq("visibilite", "partage")
    .select("id")
    .maybeSingle();
  if (error?.code === "23503") return "CATEGORIE_REFUSEE";
  if (error) {
    noterEchecBase("changer la catégorie", error.code);
    return "ERREUR_INTERNE";
  }
  return data ? "MODIFIE" : "INTROUVABLE";
}

/** Le document d'abord : dès qu'il est supprimé, plus personne ne lit son fichier. */
export async function supprimerDocument(
  id: string,
): Promise<"SUPPRIME" | "INTROUVABLE" | "VERROUILLE" | "ERREUR_INTERNE"> {
  if (!z.uuid().safeParse(id).success) return "INTROUVABLE";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .delete()
    .eq("id", id)
    .select("fichier")
    .maybeSingle<{ fichier: string | null }>();
  if (error) {
    noterEchecBase("supprimer un document", error.code);
    return "ERREUR_INTERNE";
  }
  if (!data) return ABSENCES[await expliquerAbsence(supabase, id)];
  if (data.fichier) await effacerFichier(supabase, data.fichier);
  return "SUPPRIME";
}

/** Un texte collé n'a pas de fichier : le navigateur en fabrique un avec ce texte. */
type Telechargement =
  | { etat: "pret"; adresse: string }
  | { etat: "texte"; nom: string; texte: string }
  | { etat: "introuvable" | "verrouille" | "panne" };
/** Ce que reçoit le bouton « Télécharger ». */
export type ReponseTelechargement = Telechargement | { etat: "session_expiree" };

type DocumentNomme = Parameters<typeof nomDuDocument>[0];

/**
 * Windows refuse ces signes dans le nom d'un fichier. Une apostrophe droite sert
 * de séparateur dans la réponse de Supabase : Edge perdrait le nom.
 */
const nomATelecharger = (document: DocumentNomme) =>
  nomDuDocument(document)
    .replace(/[:*?"<>|]/g, "-")
    .replaceAll("'", "’");

/** La base puis l'espace de stockage vérifient chacun le droit de lire le document. */
export async function preparerTelechargement(id: string): Promise<Telechargement> {
  const lecture = await lireDocument(id);
  if (lecture.etat !== "lu") return lecture;
  const { document } = lecture;
  if (document.format === "texte") {
    return { etat: "texte", nom: nomATelecharger(document), texte: document.texte };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    // Le nom et le fichier ensemble : l'auteur peut le remplacer entre deux lectures.
    .select("titre, format, nom_fichier, fichier")
    .eq("id", id)
    .maybeSingle<DocumentNomme & { fichier: string | null }>();
  if (error) {
    noterEchecBase("trouver un fichier", error.code);
    return { etat: "panne" };
  }
  if (!data?.fichier) return { etat: await expliquerAbsence(supabase, id) };
  const lien = await supabase.storage
    .from(ESPACE_FICHIERS)
    .createSignedUrl(data.fichier, DUREE_LIEN);
  if (lien.error) {
    noterEchecFichier("préparer un téléchargement", lien.error.status);
    return { etat: "panne" };
  }
  // Le nom est ajouté ici : la bibliothèque de Supabase le code deux fois, et
  // « Congés » deviendrait « Cong%C3%A9s ».
  const adresse = `${lien.data.signedUrl}&download=${encodeURIComponent(nomATelecharger(data))}`;
  return { etat: "pret", adresse };
}
