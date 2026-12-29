import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

import { trierParNom } from "./documents";
import { noterEchecBase } from "./journal";

const schemaComptees = z.array(
  z.object({
    id: z.string(),
    nom: z.string(),
    /** Les documents partagés seulement. Vide pour « Dossiers clients » (INV-12). */
    nombre: z.number().nullable(),
  }),
);

export type CategorieComptee = z.infer<typeof schemaComptees>[number];

/** Toutes les catégories. Rend `null` en cas d'échec. */
export async function compterParCategorie(): Promise<CategorieComptee[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("compter_par_categorie");
  if (error) {
    noterEchecBase("compter_par_categorie", error.code);
    return null;
  }
  return trierParNom(schemaComptees.safeParse(data).data ?? null);
}

// La base refuse chacune de ces actions à toute personne qui n'est pas administrateur,
// et toujours pour « Dossiers clients » : aucune ligne n'est alors trouvée.

export async function creerCategorie(
  nom: string,
): Promise<"FAIT" | "NOM_PRIS" | "ERREUR_INTERNE"> {
  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({ nom });
  if (!error) return "FAIT";
  if (error.code === "23505") return "NOM_PRIS";
  noterEchecBase("créer une catégorie", error.code);
  return "ERREUR_INTERNE";
}

export async function renommerCategorie(
  id: string,
  nom: string,
): Promise<"FAIT" | "NOM_PRIS" | "INTROUVABLE" | "ERREUR_INTERNE"> {
  if (!z.uuid().safeParse(id).success) return "INTROUVABLE";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .update({ nom })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (!error) return data ? "FAIT" : "INTROUVABLE";
  if (error.code === "23505") return "NOM_PRIS";
  noterEchecBase("renommer une catégorie", error.code);
  return "ERREUR_INTERNE";
}

export async function supprimerCategorie(
  id: string,
): Promise<"FAIT" | "OCCUPEE" | "INTROUVABLE" | "ERREUR_INTERNE"> {
  if (!z.uuid().safeParse(id).success) return "INTROUVABLE";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (!error) return data ? "FAIT" : "INTROUVABLE";
  if (error.code === "23503") return "OCCUPEE";
  noterEchecBase("supprimer une catégorie", error.code);
  return "ERREUR_INTERNE";
}
