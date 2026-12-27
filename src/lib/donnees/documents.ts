import "server-only";

import { cache } from "react";
import { z } from "zod";

import { formaterMoment } from "@/lib/dates";
import { TYPES_FICHIER, type FormatFichier } from "@/lib/documents/fichiers";
import type { Filtres } from "@/lib/documents/filtres";
import type { SaisieDocument } from "@/lib/documents/saisie";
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
    format: z.enum(["texte", "txt", "md", "pdf"]),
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
  octets: ArrayBuffer;
};

/**
 * L'auteur, la date et la visibilité sont écrits par la base. Le fichier part
 * d'abord : si le document échoue ensuite, personne ne peut lire ce fichier.
 */
export async function ajouterDocument(
  { titre, texte, categorie, motsCles }: SaisieDocument,
  recu: FichierRecu | null,
): Promise<{ id: string } | "CATEGORIE_REFUSEE" | "ERREUR_INTERNE"> {
  const supabase = await createClient();
  let fichier: string | null = null;
  if (recu) {
    fichier = `${recu.auteur}/${crypto.randomUUID()}.${recu.format}`;
    const { error } = await supabase.storage
      .from(ESPACE_FICHIERS)
      .upload(fichier, recu.octets, { contentType: TYPES_FICHIER[recu.format] });
    if (error) {
      noterEchecFichier("déposer un fichier", error.status);
      return "ERREUR_INTERNE";
    }
  }
  const { data, error } = await supabase
    .from("documents")
    .insert({
      titre,
      texte,
      categorie_id: categorie,
      mots_cles: motsCles,
      ...(recu && { format: recu.format, fichier }),
    })
    .select("id")
    .single<{ id: string }>();
  if (!error) return { id: data.id };
  // Catégorie supprimée entre-temps, ou réservée aux documents personnels.
  if (error.code === "23503") return "CATEGORIE_REFUSEE";
  noterEchecBase("ajouter un document", error.code);
  return "ERREUR_INTERNE";
}

export type LienPdf =
  | { etat: "pret"; adresse: string }
  | { etat: "introuvable" | "panne" };
/** Ce que reçoit le bouton « Télécharger le PDF ». */
export type ReponsePdf = LienPdf | { etat: "session_expiree" };

/** La base puis l'espace de stockage vérifient chacun le droit de lire le document. */
export async function creerLienPdf(id: string): Promise<LienPdf> {
  if (!z.uuid().safeParse(id).success) return { etat: "introuvable" };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .select("titre, fichier")
    .eq("id", id)
    .eq("format", "pdf")
    .maybeSingle<{ titre: string; fichier: string }>();
  if (error) {
    noterEchecBase("trouver un fichier", error.code);
    return { etat: "panne" };
  }
  if (!data) return { etat: "introuvable" };

  // Windows refuse ces signes dans le nom d'un fichier. Une apostrophe droite
  // sert de séparateur dans la réponse de Supabase : Edge perdrait le nom.
  const nom = `${data.titre.replace(/[\\/:*?"<>|]/g, "-").replaceAll("'", "’")}.pdf`;
  const lien = await supabase.storage
    .from(ESPACE_FICHIERS)
    .createSignedUrl(data.fichier, DUREE_LIEN);
  if (lien.error) {
    noterEchecFichier("préparer un téléchargement", lien.error.status);
    return { etat: "panne" };
  }
  // Le nom est ajouté ici : la bibliothèque de Supabase le code deux fois, et
  // « Congés » deviendrait « Cong%C3%A9s ».
  const adresse = `${lien.data.signedUrl}&download=${encodeURIComponent(nom)}`;
  return { etat: "pret", adresse };
}
