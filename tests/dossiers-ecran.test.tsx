// @vitest-environment jsdom
import { Activity, act, type ComponentProps, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const { push, replace, refresh, chercher } = vi.hoisted(() => ({
  push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), chercher: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace, refresh, bfcacheId: "essai" }),
}));
vi.mock("@/components/espace/contexte-espace", () => import("./faux-espace"));
vi.mock("server-only", () => ({}));
vi.mock("@/app/(application)/admin/actions", () => ({}));
vi.mock("@/app/(application)/bibliotheque/personnel/actions", () => ({ chercher }));
vi.mock("@/app/(application)/documents/actions", () => ({ supprimer: vi.fn() }));

import { ListeDocuments } from "@/app/(application)/bibliotheque/liste";
import { DossiersPersonnels } from "@/app/(application)/bibliotheque/personnel/dossiers-personnels";
import { FormulaireDocument } from "@/app/(application)/documents/formulaire-document";
import { AttendreOuverture, GardePersonnel } from "@/components/espace/garde-personnel";

import { changerEspace, lireFenetre, relire } from "./faux-espace";

const FACTURATION = { id: "11111111-1111-4111-8111-111111111111", nom: "Facturation" };
const dossier: NonNullable<ComponentProps<typeof FormulaireDocument>["document"]> = {
  id: "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11", titre: "Dupont", texte: "Budget secret", format: "texte",
  nom_fichier: null, visibilite: "personnel", categorie: { id: "22222222-2222-4222-8222-222222222222", nom: "Dossiers clients" }, mots_cles: [],
};
let racine: Root;
let page: HTMLElement;
const envoyer = vi.fn();
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", envoyer);
  changerEspace({ etat: "ouvert", fenetre: null, restant: 900 });
  page = document.body.appendChild(document.createElement("div"));
  racine = createRoot(page);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  page.remove();
  vi.unstubAllGlobals();
});

const montrer = (contenu: ReactNode) => act(async () => racine.render(contenu));
const espace = (partie: Parameters<typeof changerEspace>[0]) => act(async () => changerEspace(partie));
const trouver = <Case extends HTMLElement>(selecteur: string) => page.querySelector<Case>(selecteur)!;
const cliquer = (element: HTMLElement) => act(async () => element.click());
const bouton = (nom: string) => [...page.querySelectorAll("button")].find((e) => e.textContent?.trim() === nom)!;
async function taper(selecteur: string, valeur: string) {
  const element = trouver<HTMLInputElement>(selecteur);
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), "value")!.set!.call(element, valeur);
  await act(async () => { element.dispatchEvent(new Event("input", { bubbles: true })); });
}
/** Tout ce que la page contient, champs compris. */
const contenu = () => page.innerHTML + [...page.querySelectorAll<HTMLInputElement>("input, textarea")].map((e) => e.value).join();
const choix = (valeur: string) => trouver<HTMLInputElement>(`[name=visibilite][value=${valeur}]`);
const retenu = () => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }));

test("verrouillée pendant l'écriture, la saisie quitte la page puis revient au même endroit", async () => {
  await montrer(<FormulaireDocument categories={[FACTURATION]} document={dossier} />);
  expect(page.textContent).toContain("Un document personnel ne peut jamais être partagé.");
  expect(page.querySelector("[name=visibilite], [name=categorie]")).toBeNull();
  const zone = trouver<HTMLTextAreaElement>("[name=texte]");
  await act(async () => zone.focus());
  await taper("[name=texte]", "Budget de 9 000 €");
  zone.setSelectionRange(3, 5);

  await espace({ etat: "verrouille" });
  expect(contenu()).not.toMatch(/Dupont|Budget|9 000/);
  expect(page.textContent).toContain("vous la retrouverez en l'ouvrant");
  expect(lireFenetre()).toBe("code");
  // Fermer l'onglet perdrait encore la saisie : le navigateur demande toujours.
  expect(retenu()).toBe(true);

  await espace({ etat: "ouvert", fenetre: null });
  const rendue = trouver<HTMLTextAreaElement>("[name=texte]");
  expect(rendue.value).toBe("Budget de 9 000 €");
  expect(trouver<HTMLInputElement>("[name=titre]").value).toBe("Dupont");
  expect(document.activeElement).toBe(rendue);
  expect([rendue.selectionStart, rendue.selectionEnd]).toEqual([3, 5]);
});

test("la base a verrouillé avant l'écran : rien n'est perdu, et un message le dit", async () => {
  await montrer(<FormulaireDocument categories={[FACTURATION]} document={dossier} />);
  await taper("[name=texte]", "Budget révisé");
  envoyer.mockResolvedValue({ ok: true, json: async () => ({ etat: "verrouille" }) });
  relire.mockImplementation(() => changerEspace({ etat: "verrouille" }));
  await cliquer(bouton("Enregistrer les modifications"));
  expect(contenu()).not.toContain("Budget");
  await espace({ etat: "ouvert", fenetre: null });
  expect(page.textContent).toContain("rien n'a été enregistré");
  expect(trouver<HTMLTextAreaElement>("[name=texte]").value).toBe("Budget révisé");
  envoyer.mockResolvedValue({ ok: true, json: async () => ({ etat: "modifie" }) });
  await cliquer(bouton("Enregistrer les modifications"));
  expect(JSON.parse(envoyer.mock.calls[1][1].body)).toEqual({ titre: "Dupont", texte: "Budget révisé", motsCles: [], visibilite: "personnel" });
});

test("ce message ne revient pas après un second verrouillage, sans rapport", async () => {
  await montrer(<FormulaireDocument categories={[FACTURATION]} document={dossier} />);
  envoyer.mockResolvedValue({ ok: true, json: async () => ({ etat: "verrouille" }) });
  relire.mockImplementation(() => changerEspace({ etat: "verrouille" }));
  await cliquer(bouton("Enregistrer les modifications"));
  await espace({ etat: "ouvert", fenetre: null });
  expect(page.textContent).toContain("rien n'a été enregistré");
  const titre = trouver<HTMLInputElement>("[name=titre]");
  await act(async () => titre.focus());
  await espace({ etat: "verrouille" });
  await espace({ etat: "ouvert", fenetre: null });
  expect(page.textContent).not.toContain("rien n'a été enregistré");
  expect(document.activeElement).toBe(trouver("[name=titre]"));
});

test("les données écrites par Next.js dans la page sont retirées", async () => {
  const script = document.head.appendChild(document.createElement("script"));
  script.type = "text/plain";
  script.textContent = 'self.__next_f.push([1,"Budget secret"])';
  await montrer(<GardePersonnel actif={false}><p>Partagé</p></GardePersonnel>);
  expect(script.isConnected).toBe(true);
  await montrer(<GardePersonnel><p>Secret</p></GardePersonnel>);
  expect(script.isConnected).toBe(false);
});

test("« Afficher plus » ne met pas le nombre de dossiers dans l'adresse", async () => {
  const documents = Array.from({ length: 25 }, (_, rang) => ({
    id: `d${rang}`, titre: `Client ${rang + 1}`, format: "texte" as const, auteur: "Léa",
    categorie: dossier.categorie, visibilite: "personnel" as const, quand: "Ajouté le 28 décembre", modifie_le: null, modifiable: true,
  }));
  await montrer(<ListeDocuments documents={documents} total={25} filtres={null} />);
  expect(page.querySelectorAll("li h2")).toHaveLength(20);
  await cliquer(bouton("Afficher plus"));
  expect(page.querySelectorAll("li h2")).toHaveLength(25);
  expect(replace).not.toHaveBeenCalled();
});

test("chercher dans ses dossiers : ni les mots, ni les résultats ne restent après le verrouillage", async () => {
  const documents = ["Dupont", "Martin"].map((titre) => ({
    id: titre, titre, format: "texte" as const, auteur: "Léa",
    categorie: dossier.categorie, visibilite: "personnel" as const, quand: "hier", modifie_le: null, modifiable: true,
  }));
  const extrait = [{ texte: "Le ", trouve: false }, { texte: "budget", trouve: true }];
  const ecran = (liste: typeof documents) => (
    <GardePersonnel>
      <DossiersPersonnels documents={liste} total={liste.length}>{null}</DossiersPersonnels>
    </GardePersonnel>
  );
  const valider = () => act(async () => { trouver("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
  await montrer(ecran(documents));
  expect(trouver("[role=status]").textContent).toBe("2 dossiers");

  chercher.mockResolvedValue({ etat: "trouve", total: 1, documents: [{ ...documents[1], extrait, titre_trouve: extrait, mots_cles_trouves: extrait }] });
  await taper("form input", "budgets");
  await valider();
  expect(chercher.mock.calls).toEqual([["budgets"]]);
  expect(trouver("[role=status]").textContent).toBe("1 dossier pour « budgets »");
  expect(trouver("mark").textContent).toBe("budget");
  // Les mots ne vont jamais dans l'adresse.
  expect(replace).not.toHaveBeenCalled();
  // Supprimé depuis les résultats, le dossier les quitte aussi.
  await montrer(ecran([documents[0]]));
  expect(page.textContent).toContain("Aucun dossier ne correspond à « budgets »");
  await montrer(ecran(documents));
  // Ajouté sur un autre appareil : absent de la liste, mais trouvé.
  chercher.mockResolvedValue({ etat: "trouve", total: 1, documents: [{ ...documents[0], id: "ailleurs", titre: "Durand" }] });
  await valider();
  expect(page.textContent).toContain("Durand");

  chercher.mockResolvedValue({ etat: "panne" });
  await valider();
  expect(page.textContent).toContain("Impossible de chercher pour le moment");

  await espace({ etat: "verrouille" });
  expect(contenu()).not.toMatch(/budget|Martin|Dupont/);
  await espace({ etat: "ouvert", fenetre: null });
  expect(trouver<HTMLInputElement>("form input").value).toBe("");
  expect(trouver("[role=status]").textContent).toBe("2 dossiers");
});

test("une erreur déjà corrigée ne revient pas après le masquage", async () => {
  await montrer(<FormulaireDocument categories={[FACTURATION]} document={dossier} />);
  await taper("[name=titre]", " ");
  await cliquer(bouton("Enregistrer les modifications"));
  expect(page.textContent).toContain("Indiquez un titre.");
  await taper("[name=titre]", "Martin");
  await espace({ etat: "verrouille" });
  await espace({ etat: "ouvert", fenetre: null });
  expect(page.textContent).not.toContain("Indiquez un titre.");
  expect(trouver<HTMLInputElement>("[name=titre]").value).toBe("Martin");
});

test("un fichier choisi est gardé pendant que l'espace est verrouillé", async () => {
  await montrer(<FormulaireDocument categories={[FACTURATION]} visibiliteDemandee="personnel" />);
  expect(choix("personnel").checked).toBe(true);
  const champ = trouver<HTMLInputElement>('input[type="file"]');
  Object.defineProperty(champ, "files", { value: [new File(["Budget"], "Client Martin.txt")] });
  // Verrouillé pendant la lecture même du fichier.
  await act(async () => { champ.dispatchEvent(new Event("change", { bubbles: true })); changerEspace({ etat: "verrouille" }); });
  await act(() => new Promise((finir) => setTimeout(finir, 50)));
  expect(contenu()).not.toContain("Martin");
  await espace({ etat: "ouvert", fenetre: null });
  expect(page.textContent).toContain("Client Martin.txt");
  expect(page.textContent).toContain("Texte lu");
  expect(trouver<HTMLInputElement>("[name=titre]").value).toBe("Client Martin");
});

test("« Personnel » demande le code ; sans lui, le choix reste « Partagé »", async () => {
  await espace({ etat: "verrouille" });
  await montrer(<FormulaireDocument categories={[FACTURATION]} visibiliteDemandee="partage" />);
  expect(lireFenetre()).toBeNull();
  await cliquer(choix("personnel"));
  expect(lireFenetre()).toBe("code");
  await espace({ fenetre: null });
  expect(choix("partage").checked).toBe(true);
  // Ouvrir l'espace plus tard, pour autre chose, ne change pas ce choix.
  await espace({ etat: "ouvert" });
  expect(choix("partage").checked).toBe(true);

  await espace({ etat: "verrouille" });
  await cliquer(choix("personnel"));
  await espace({ etat: "ouvert", fenetre: null });
  expect(choix("personnel").checked).toBe(true);
  expect(page.textContent).toContain("Dossiers clients");
  expect(page.querySelector("[name=categorie]")).toBeNull();
  await cliquer(choix("partage"));
  expect(page.querySelector("[name=categorie]")).not.toBeNull();
});

test("espace bloqué ou jamais créé : « Personnel » est inactif, avec la raison", async () => {
  await espace({ etat: "bloque", restant: 600 });
  await montrer(<FormulaireDocument categories={[FACTURATION]} visibiliteDemandee="partage" />);
  expect(choix("personnel").disabled).toBe(true);
  expect(page.textContent).toMatch(/Votre espace est bloqué jusqu'à \d+ h \d\d\./);
  await espace({ etat: "a_creer" });
  expect(choix("personnel").disabled).toBe(true);
  expect(page.querySelector('a[href="/bibliotheque/personnel"]')?.textContent).toBe("Créer mon espace");
});

test("une page gardée en mémoire ne contient plus rien de personnel", async () => {
  const afficher = (mode: "visible" | "hidden") =>
    montrer(<Activity mode={mode}><GardePersonnel><p>Secret</p></GardePersonnel></Activity>);
  await afficher("visible");
  expect(contenu()).toContain("Secret");
  await afficher("hidden");
  expect(contenu()).not.toContain("Secret");
  await espace({ etat: "verrouille" });
  await afficher("visible");
  expect(contenu()).not.toContain("Secret");
  await espace({ etat: "ouvert", fenetre: null });
  expect(contenu()).toContain("Secret");
});

test("un dossier refusé par la base est redemandé dès que l'espace est ouvert", async () => {
  await espace({ etat: "verrouille" });
  await montrer(<GardePersonnel><AttendreOuverture /></GardePersonnel>);
  expect(refresh).not.toHaveBeenCalled();
  expect(lireFenetre()).toBe("code");
  await espace({ etat: "ouvert", fenetre: null });
  expect(refresh).toHaveBeenCalledTimes(1);
});
