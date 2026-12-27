import "server-only";

import { cache } from "react";
import { z } from "zod";

import { formaterMoment } from "@/lib/dates";
import type { Filtres } from "@/lib/documents/filtres";
import type { SaisieDocument } from "@/lib/documents/saisie";
import { createClient } from "@/lib/supabase/server";

import { noterEchecBase } from "./journal";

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
  .extend({ texte: z.string(), mots_cles: z.array(z.string()) })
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

/** L'auteur, la date et la visibilité sont écrits par la base. */
export async function ajouterDocument({
  titre,
  texte,
  categorie,
  motsCles,
}: SaisieDocument): Promise<{ id: string } | "CATEGORIE_REFUSEE" | "ERREUR_INTERNE"> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .insert({ titre, texte, categorie_id: categorie, mots_cles: motsCles })
    .select("id")
    .single<{ id: string }>();
  if (!error) return { id: data.id };
  // Catégorie supprimée entre-temps, ou réservée aux documents personnels.
  if (error.code === "23503") return "CATEGORIE_REFUSEE";
  noterEchecBase("ajouter un document", error.code);
  return "ERREUR_INTERNE";
}
