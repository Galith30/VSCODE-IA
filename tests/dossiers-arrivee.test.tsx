// @vitest-environment jsdom
import { Activity, act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const adresse = vi.hoisted(() => ({ visite: "1", chemin: "/documents/nouveau", parametres: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), bfcacheId: adresse.visite }),
  usePathname: () => adresse.chemin,
  useSearchParams: () => new URLSearchParams(adresse.parametres),
}));
vi.mock("@/components/espace/contexte-espace", () => import("./faux-espace"));

import { FormulaireDocument } from "@/app/(application)/documents/formulaire-document";
import { FormulaireAjout } from "@/app/(application)/documents/nouveau/formulaire-ajout";
import { NOUVEAU_DOCUMENT, NOUVEAU_DOSSIER } from "@/lib/adresses";
import { lireVisibilite } from "@/lib/documents/saisie";

const CATEGORIES = [{ id: "11111111-1111-4111-8111-111111111111", nom: "Facturation" }];
let racine: Root;
let page: HTMLElement;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  Object.assign(adresse, { visite: "1", chemin: "/documents/nouveau", parametres: "" });
  page = document.body.appendChild(document.createElement("div"));
  racine = createRoot(page);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  page.remove();
  vi.unstubAllGlobals();
});
const montrer = (contenu: ReactNode) => act(async () => racine.render(contenu));
const coche = () => page.querySelector<HTMLInputElement>("[name=visibilite]:checked")?.value ?? "rien";
const cliquer = (valeur: string) => act(async () => page.querySelector<HTMLInputElement>(`[value=${valeur}]`)!.click());

// Next.js garde la page quittée. Au retour, il la dessine d'abord avec le nouveau
// numéro de visite et les données de la visite d'avant, puis avec les nouvelles.
test("« Partagé » choisi lors d'une visite d'avant ne reste pas quand on vient de l'espace", async () => {
  await montrer(<FormulaireDocument categories={CATEGORIES} visibiliteDemandee="partage" />);
  await cliquer("partage");
  expect(coche()).toBe("partage");
  adresse.visite = "2";
  await montrer(<FormulaireDocument categories={CATEGORIES} visibiliteDemandee="partage" />);
  await montrer(<FormulaireDocument categories={CATEGORIES} visibiliteDemandee="personnel" />);
  expect(coche()).toBe("personnel");
});

test("flèche Retour ou Suivant : le choix fait à la main ne reste pas", async () => {
  const afficher = (mode: "visible" | "hidden", demandee: "partage" | "personnel") =>
    montrer(<Activity mode={mode}><FormulaireDocument categories={CATEGORIES} visibiliteDemandee={demandee} /></Activity>);
  for (const [demandee, autre] of [["personnel", "partage"], ["partage", "personnel"]] as const) {
    await afficher("visible", demandee);
    await cliquer(autre);
    expect(coche()).toBe(autre);
    await afficher("hidden", demandee);
    await afficher("visible", demandee);
    expect(coche()).toBe(demandee);
  }
});

test("le serveur tarde : le formulaire de la visite d'avant n'est pas montré", async () => {
  adresse.parametres = "visibilite=partage";
  await montrer(<FormulaireAjout categories={CATEGORIES} visibilite="partage" />);
  expect(coche()).toBe("partage");
  Object.assign(adresse, { visite: "2", parametres: "visibilite=personnel" });
  await montrer(<FormulaireAjout categories={CATEGORIES} visibilite="partage" />);
  expect(page.querySelector("form")).toBeNull();
  await montrer(<FormulaireAjout categories={CATEGORIES} visibilite="personnel" />);
  expect(coche()).toBe("personnel");
  await cliquer("partage");
  expect(coche()).toBe("partage");
});

test("provenance inconnue : rien n'est coché, et l'ajout demande de choisir", async () => {
  const envoyer = vi.fn();
  vi.stubGlobal("fetch", envoyer);
  await montrer(<FormulaireAjout categories={CATEGORIES} visibilite={null} />);
  expect(coche()).toBe("rien");
  expect(page.textContent).toContain("Choisissez qui pourra lire ce document.");
  expect(page.querySelector("[name=categorie]")).toBeNull();
  await act(async () => page.querySelector<HTMLButtonElement>("[type=submit]")!.click());
  expect(page.querySelector("#document-visibilite-erreur")?.textContent).toBe("Choisissez « Partagé » ou « Personnel ».");
  expect(envoyer).not.toHaveBeenCalled();
  await cliquer("partage");
  expect(page.querySelector("#document-visibilite-erreur")).toBeNull();
  expect(page.querySelector("[name=categorie]")).not.toBeNull();
});

test("les deux liens disent d'où l'on vient ; toute autre adresse est un doute", () => {
  const lire = (lien: string) => lireVisibilite(new URL(lien, "http://essai.invalid").searchParams.get("visibilite"));
  expect(lire(NOUVEAU_DOCUMENT)).toBe("partage");
  expect(lire(NOUVEAU_DOSSIER)).toBe("personnel");
  for (const valeur of [undefined, null, "", "oui", ["personnel", "partage"]]) expect(lireVisibilite(valeur)).toBeNull();
});
