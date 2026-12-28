import "server-only";

import { cache } from "react";
import { z } from "zod";

import { formaterMoment } from "@/lib/dates";
import {
  TYPES_FICHIER,
  nomDuDocument,
  type FormatFichier,
} from "@/lib/documents/fichiers";
import type { Filtres } from "@/lib/documents/filtres";
import type { SaisieDocument, SaisieModification } from "@/lib/documents/saisie";
import { createClient } from "@/lib/supabase/server";

import { noterEchecBase, noterEchecFichier } from "./journal";

/** L'espace de stockage privé, créé par la migration 0007. */
const ESPACE_FICHIERS = "documents";
/** Le lien de téléchargement ne marche plus après 60 secondes. */
const DUREE_LIEN = 60;

const schemaCategorie = z.object({ id: z.string(), nom: z.string() });

/** `quand` est la date d'ajout, prête à afficher à l'heure de Paris. */
const schemaResume = z.object({
  id: z.string(),
  titre: z.string(),
  auteur: z.string(),
  categorie: schemaCategorie,
  visibilite: z.literal("partage"),
  ajoute_le: z.string(),
  /** Montre « Modifier » et « Supprimer ». C'est la base qui protège (0008). */
  modifiable: z.boolean(),
  format: z.enum(["texte", "txt", "md", "pdf"]),
});
const ajouterQuand = <D extends { ajoute_le: string }>({ ajoute_le, ...reste }: D) => ({
  ...reste,
  quand: formaterMoment(ajoute_le),
});

const schemaListe = z.object({
  total_partages: z.number(),
  total: z.number(),
  documents: z.array(schemaResume.transform(ajouterQuand)),
});
const schemaDocument = schemaResume
  .extend({
    texte: z.string(),
    /** Vide pour un texte collé, et pour un fichier ajouté avant la migration 0009. */
    nom_fichier: z.string().nullable(),
    mots_cles: z.array(z.string()),
  })
  .transform(ajouterQuand);

export type Categorie = z.infer<typeof schemaCategorie>;
export type ResumeDocument = z.infer<typeof schemaListe>["documents"][number];
export type DocumentComplet = z.infer<typeof schemaDocument>;

/** Absent et interdit donnent la même réponse. */
export type LectureDocument =
  | { etat: "lu"; document: DocumentComplet }
  | { etat: "introuvable" }
  | { etat: "panne" };
/** Ce que reçoit le volet de lecture. */
export type ReponseLecture = LectureDocument | { etat: "session_expiree" };

/** Celles qu'un document partagé peut recevoir. Rend `null` en cas d'échec. */
export async function listerCategories(): Promise<Categorie[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, nom")
    .eq("reservee", false)
    .order("nom");
  if (error) {
    noterEchecBase("lister les catégories", error.code);
    return null;
  }
  return z.array(schemaCategorie).safeParse(data).data ?? null;
}

/** Les documents partagés, du plus récent au plus ancien. `null` en cas d'échec. */
export async function listerDocuments({ categorie, lesMiens, nombre }: Filtres) {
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
  return schemaListe.safeParse(data).data ?? null;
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
    if (data === null) return { etat: "introuvable" };
    const lu = schemaDocument.safeParse(data);
    return lu.success ? { etat: "lu", document: lu.data } : { etat: "panne" };
  },
);

export type FichierRecu = {
  /** La personne connectée : le fichier va dans son dossier. */
  auteur: string;
  format: FormatFichier;
  /** Le nom d'origine, déjà nettoyé. */
  nom: string;
  octets: ArrayBuffer;
};

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Rend le nom du fichier déposé, ou `null` en cas d'échec. */
async function deposerFichier(
  supabase: Supabase,
  { auteur, format, octets }: FichierRecu,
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
 * L'auteur, la date et la visibilité sont écrits par la base. Le fichier part
 * d'abord : si le document échoue ensuite, personne ne peut lire ce fichier.
 */
export async function ajouterDocument(
  { titre, texte, categorie, motsCles }: SaisieDocument,
  recu: FichierRecu | null,
): Promise<{ id: string } | "CATEGORIE_REFUSEE" | "ERREUR_INTERNE"> {
  const supabase = await createClient();
  const fichier = recu && (await deposerFichier(supabase, recu));
  if (recu && !fichier) return "ERREUR_INTERNE";
  const { data, error } = await supabase
    .from("documents")
    .insert({
      titre,
      texte,
      categorie_id: categorie,
      mots_cles: motsCles,
      ...(recu && { format: recu.format, fichier, nom_fichier: recu.nom }),
    })
    .select("id")
    .single<{ id: string }>();
  if (!error) return { id: data.id };
  // Catégorie supprimée entre-temps, ou réservée aux documents personnels.
  if (error.code === "23503") return "CATEGORIE_REFUSEE";
  noterEchecBase("ajouter un document", error.code);
  return "ERREUR_INTERNE";
}

/**
 * Change un document de la personne connectée ; la base refuse celui d'une autre.
 * Avec `recu`, le nouveau fichier part d'abord, et l'ancien n'est effacé qu'une fois
 * remplacé : un échec laisse toujours le document entier.
 */
export async function modifierDocument(
  id: string,
  { titre, texte, categorie, motsCles }: SaisieModification,
  recu: FichierRecu | null,
): Promise<"MODIFIE" | "INTROUVABLE" | "CATEGORIE_REFUSEE" | "ERREUR_INTERNE"> {
  if (!z.uuid().safeParse(id).success) return "INTROUVABLE";
  const supabase = await createClient();

  let ancien: string | null = null;
  let nouveau: string | null = null;
  if (recu) {
    // Avant d'envoyer 20 Mo : ce document est-il bien à cette personne ?
    const { data, error } = await supabase
      .from("documents")
      .select("fichier")
      .eq("id", id)
      .eq("auteur_id", recu.auteur)
      .maybeSingle<{ fichier: string | null }>();
    if (error) {
      noterEchecBase("trouver le fichier à remplacer", error.code);
      return "ERREUR_INTERNE";
    }
    if (!data?.fichier) return "INTROUVABLE";
    ancien = data.fichier;
    nouveau = await deposerFichier(supabase, recu);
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
  if (!error && !recu) return "INTROUVABLE";
  noterEchecBase("modifier un document", error?.code);
  return "ERREUR_INTERNE";
}

/** Le document d'abord : dès qu'il est supprimé, plus personne ne lit son fichier. */
export async function supprimerDocument(
  id: string,
): Promise<"SUPPRIME" | "INTROUVABLE" | "ERREUR_INTERNE"> {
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
  if (!data) return "INTROUVABLE";
  if (data.fichier) await effacerFichier(supabase, data.fichier);
  return "SUPPRIME";
}

/** Un texte collé n'a pas de fichier : le navigateur en fabrique un avec ce texte. */
type Telechargement =
  | { etat: "pret"; adresse: string }
  | { etat: "texte"; nom: string; texte: string }
  | { etat: "introuvable" | "panne" };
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
  if (!data?.fichier) return { etat: "introuvable" };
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
