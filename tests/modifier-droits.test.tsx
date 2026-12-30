// @vitest-environment jsdom
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";

const { lireDocument, listerCategories } = vi.hoisted(() => ({
  lireDocument: vi.fn(),
  listerCategories: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  notFound: () => { throw new Error("introuvable"); },
  useRouter: () => ({ bfcacheId: "essai" }),
}));
vi.mock("@/lib/donnees/session", () => ({ exigerProfil: async () => ({}) }));
vi.mock("@/lib/donnees/documents", () => ({ lireDocument, listerCategories }));
vi.mock("@/app/(application)/admin/actions", () => ({}));
vi.mock("@/app/(application)/documents/actions", () => ({ supprimer: vi.fn() }));
vi.mock("@/components/espace/contexte-espace", () => import("./faux-espace"));

import { ListeDocuments } from "@/app/(application)/bibliotheque/liste";
import PageModifierDocument from "@/app/(application)/documents/[id]/modifier/page";

const document = {
  id: "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11",
  titre: "Relances",
  texte: "J+35",
  format: "md" as const,
  nom_fichier: "Relances.markdown",
  visibilite: "partage" as const,
  categorie: { id: "11111111-1111-4111-8111-111111111111", nom: "Facturation" },
  mots_cles: [],
  auteur: "Léa Moreau",
  quand: "aujourd'hui à 11 h 00",
  modifie_le: null as string | null,
};
/** La page attend ses données : on appelle son contenu, comme le serveur. */
async function ouvrir(lecture: object) {
  lireDocument.mockResolvedValue(lecture);
  const page = PageModifierDocument({ params: Promise.resolve({ id: document.id }) } as never) as ReactElement<{
    children: ReactElement<object, (props: object) => Promise<ReactElement>>;
  }>;
  const contenu = page.props.children;
  return renderToStaticMarkup(await contenu.type(contenu.props));
}
beforeEach(() => listerCategories.mockResolvedValue([document.categorie]));

test("l'adresse « modifier » n'existe que pour l'auteur", async () => {
  expect(await ouvrir({ etat: "lu", document: { ...document, modifiable: true } })).toContain("Enregistrer les modifications");
  await expect(ouvrir({ etat: "lu", document: { ...document, modifiable: false } })).rejects.toThrow("introuvable");
  await expect(ouvrir({ etat: "introuvable" })).rejects.toThrow("introuvable");
  expect(await ouvrir({ etat: "panne" })).toContain("Impossible de charger");
});

test("dans la liste, « Modifié le » suit la date d'ajout, seulement après une modification", () => {
  const afficher = (modifie_le: string | null) =>
    renderToStaticMarkup(
      <ListeDocuments
        documents={[{ ...document, modifiable: false, modifie_le }]}
        total={1}
        filtres={{ recherche: "", categorie: null, lesMiens: false, nombre: 20 }}
      />,
    );
  expect(afficher(null)).not.toContain("Modifié");
  expect(afficher("29 déc. 2026")).toMatch(/11 h 00.*Modifié le 29 déc\. 2026/);
});

test("dans la liste, un collègue peut seulement télécharger", () => {
  const afficher = (modifiable: boolean) =>
    renderToStaticMarkup(
      <ListeDocuments
        documents={[{ ...document, modifiable }]}
        total={1}
        filtres={{ recherche: "", categorie: null, lesMiens: false, nombre: 20 }}
      />,
    );
  expect(afficher(true)).toMatch(/Télécharger.*Modifier.*Supprimer/);
  expect(afficher(false)).toMatch(/Télécharger/);
  expect(afficher(false)).not.toMatch(/Modifier|Supprimer/);
  expect(afficher(false)).toContain("Markdown");
});

test("la catégorie filtre la liste, en gardant « Mes documents seulement »", () => {
  const page = window.document.createElement("div");
  page.innerHTML = renderToStaticMarkup(
    <ListeDocuments
      documents={[{ ...document, modifiable: false }]}
      total={1}
      filtres={{ recherche: "", categorie: null, lesMiens: true, nombre: 60 }}
    />,
  );
  const liens = [...page.querySelectorAll("a")].map((lien) => [lien.textContent, lien.getAttribute("href")]);
  expect(liens).toContainEqual([
    "Voir seulement : Facturation",
    `/bibliotheque?categorie=${document.categorie.id}&mes=oui`,
  ]);
  // « Partagé » n'est ni un lien, ni un bouton.
  const partage = [...page.querySelectorAll("span")].find((element) => element.textContent === "Partagé")!;
  expect(partage.closest("a, button")).toBeNull();
});
