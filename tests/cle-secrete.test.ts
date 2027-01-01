import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Prouve que les clés secrètes n'arrivent jamais dans le navigateur, de trois façons :
// où elles sont écrites, ce que les écrans importent, et ce qui a été construit.

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(RACINE, "src");
const ADMIN = "lib/supabase/admin/";
const lister = (dossier: string) =>
  readdirSync(dossier, { recursive: true, withFileTypes: true })
    .filter((entree) => entree.isFile())
    .map((entree) => join(entree.parentPath, entree.name));
const nom = (fichier: string) => relative(SRC, fichier).replaceAll("\\", "/");
const code = new Map(
  lister(SRC).filter((f) => /\.tsx?$/.test(f)).map((f) => [nom(f), readFileSync(f, "utf8")]),
);
const contiennent = (motif: RegExp) => [...code].filter(([, texte]) => motif.test(texte)).map(([f]) => f);

/** Les fichiers qu'un fichier importe vraiment. Un import de type disparaît à la construction. */
function imports(fichier: string): string[] {
  const texte = code.get(fichier)!;
  const chemins = [
    ...texte.matchAll(/(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/g),
    ...texte.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g),
  ].map(([, chemin]) => chemin);
  return chemins.flatMap((chemin) => {
    const base = chemin.startsWith("@/")
      ? chemin.slice(2)
      : chemin.startsWith(".") ? nom(join(SRC, dirname(fichier), chemin)) : null;
    if (base === null) return [];
    return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].filter((f) => code.has(f));
  });
}

it("la clé de Supabase est lue par un seul fichier, dans son dossier", () => {
  expect(contiennent(/SUPABASE_SECRET_KEY/).filter((f) => !f.startsWith(ADMIN))).toEqual([]);
  expect(contiennent(/process\.env\.SUPABASE_SECRET_KEY/)).toEqual([`${ADMIN}client.ts`]);
  expect(contiennent(/process\.env\.GEMINI_API_KEY/)).toEqual(["lib/ia/gemini.ts"]);
  // Une conversation ne passe jamais par elle.
  expect(contiennent(/enregistrer_echange|trouver_passages|from\("(conversations|messages|sources_citees)"\)/)).toEqual(["lib/donnees/conversations.ts"]);
  // Le client qui la porte ne sort pas du dossier.
  expect(contiennent(/supabase\/admin\/client|creerClientAdmin/).filter((f) => !f.startsWith(ADMIN))).toEqual([]);
  expect(contiennent(/NEXT_PUBLIC_\w*(SECRET|GEMINI|SERVICE)|service_role|sb_secret_/)).toEqual([]);
});

it("ces fichiers refusent d'être construits pour le navigateur", () => {
  const proteges = [...code.keys()].filter((f) => f.startsWith(ADMIN));
  expect(proteges.length).toBeGreaterThan(0);
  for (const f of [...proteges, "lib/ia/gemini.ts", "lib/ia/preparer.ts", "lib/ia/chercher.ts", "lib/ia/rediger.ts", "lib/ia/repondre.ts", "lib/donnees/conversations.ts"]) {
    expect(code.get(f)).toMatch(/^import "server-only";/);
  }
});

it("aucun écran du navigateur n'importe ces fichiers, même de loin", () => {
  const ecrans = contiennent(/^"use client";/);
  expect(ecrans.length).toBeGreaterThan(20);
  const vus = new Set(ecrans);
  for (const fichier of vus) {
    // Une action serveur reste sur le serveur : l'écran n'en reçoit que l'adresse.
    if (/^"use server";/.test(code.get(fichier)!)) continue;
    imports(fichier).forEach((f) => vus.add(f));
  }
  expect(vus).toContain("components/documents/preparation.tsx");
  expect(vus).toContain("app/(application)/assistant/assistant.tsx");
  expect([...vus].filter((f) => f.startsWith(ADMIN) || f.startsWith("lib/ia/"))).toEqual([]);
});

const CONSTRUIT = join(RACINE, ".next/static");
describe.skipIf(!existsSync(CONSTRUIT))("la version construite", () => {
  it("n'envoie au navigateur ni clé, ni nom de clé, ni outil de Google", () => {
    const fautifs = lister(CONSTRUIT).filter((f) =>
      /SUPABASE_SECRET_KEY|sb_secret_[A-Za-z0-9]|GEMINI_API_KEY|GoogleGenAI|gemini-embedding|commencer_preparation|reserver_recherche_ia|reserver_question_ia|flash-lite|Tu es l'assistant/.test(readFileSync(f, "utf8")),
    );
    expect(fautifs).toEqual([]);
  });
});
