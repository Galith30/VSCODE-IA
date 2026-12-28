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
vi.mock("@/app/(application)/documents/actions", () => ({ supprimer: vi.fn() }));

import { ListeDocuments } from "@/app/(application)/bibliotheque/liste";
import PageModifierDocument from "@/app/(application)/documents/[id]/modifier/page";

const document = {
  id: "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11",
  titre: "Relances",
  texte: "J+35",
  format: "texte" as const,
  visibilite: "partage" as const,
  categorie: { id: "11111111-1111-4111-8111-111111111111", nom: "Facturation" },
  mots_cles: [],
  auteur: "Léa Moreau",
  quand: "aujourd'hui à 11 h 00",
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

test("dans la liste, un document qu'on ne peut pas modifier n'a aucun bouton", () => {
  const afficher = (modifiable: boolean) =>
    renderToStaticMarkup(
      <ListeDocuments
        documents={[{ ...document, modifiable }]}
        total={1}
        filtres={{ categorie: null, lesMiens: false, nombre: 20 }}
      />,
    );
  expect(afficher(true)).toMatch(/Modifier.*Supprimer/);
  expect(afficher(false)).not.toMatch(/Modifier|Supprimer/);
});
