// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const { relancer } = vi.hoisted(() => ({ relancer: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), bfcacheId: "essai" }),
}));
vi.mock("@/components/espace/contexte-espace", () => import("./faux-espace"));
vi.mock("server-only", () => ({}));
vi.mock("@/app/(application)/admin/actions", () => ({}));
vi.mock("@/app/(application)/documents/actions", () => ({ supprimer: vi.fn(), relancer }));

import { ListeDocuments } from "@/app/(application)/bibliotheque/liste";
import { InfosSuivies } from "@/components/documents/preparation";
import type { Statut } from "@/lib/documents/statut";
import type { ResumeDocument } from "@/lib/donnees/documents";

import { relire } from "./faux-espace";

const ID = "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11";
const AUTRE = "0b6b7c1e-1111-4c39-9f0b-0d6b6f0c7a11";
const document_ = (statut?: Statut, id = ID, modifiable = true): ResumeDocument => ({
  id, titre: "Relances", auteur: "Léa", categorie: { id: ID, nom: "Paie" }, visibilite: "partage",
  quand: "aujourd'hui", modifie_le: null, modifiable, format: "texte", ...(statut && { statut }),
});
const EN_COURS: Statut = { statut: "en_preparation", raison: null };
const erreur = (raison: Statut["raison"]): Statut => ({ statut: "erreur", raison });

let racine: Root;
let page: HTMLElement;
const demander = vi.fn();
const repondre = (statuts: Record<string, Statut>) =>
  demander.mockResolvedValue({ ok: true, json: async () => ({ etat: "lus", statuts }) });
beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", demander);
  page = document.body.appendChild(document.createElement("div"));
  racine = createRoot(page);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  page.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const montrer = (contenu: ReactNode) => act(async () => racine.render(contenu));
const passer = (duree: number) => act(async () => vi.advanceTimersByTimeAsync(duree));
const reessayer = () => page.querySelector("button")!;
const cliquer = () => act(async () => reessayer().click());

test("passe seule de « En préparation » à « Prêt », puis arrête de demander", async () => {
  await montrer(<InfosSuivies document={document_(EN_COURS)} />);
  expect(page.textContent).toContain("En préparation");
  expect(page.textContent).toContain("Vous pouvez déjà le lire");
  repondre({ [ID]: EN_COURS });
  await passer(3_000);
  // En POST : une adresse ouverte repousserait la déconnexion après 30 minutes.
  expect(demander).toHaveBeenCalledWith("/api/documents/statuts", expect.objectContaining({ method: "POST", body: JSON.stringify({ ids: [ID] }) }));
  repondre({ [ID]: { statut: "pret", raison: null } });
  await passer(3_000);
  expect(page.textContent).toContain("Prêt");
  expect(page.textContent).not.toContain("En préparation");
  demander.mockClear();
  await passer(60_000);
  expect(demander).not.toHaveBeenCalled();
});

test("une panne du suivi ne l'arrête pas ; quitter la page, si", async () => {
  await montrer(<InfosSuivies document={document_(EN_COURS)} />);
  demander.mockRejectedValue(new Error("Réseau"));
  await passer(9_000);
  expect(demander).toHaveBeenCalledTimes(3);
  await montrer(null);
  await passer(9_000);
  expect(demander).toHaveBeenCalledTimes(3);
});

test("la session est finie : le suivi s'arrête", async () => {
  demander.mockResolvedValue({ ok: true, json: async () => ({ etat: "session_expiree" }) });
  await montrer(<InfosSuivies document={document_(EN_COURS)} />);
  await passer(30_000);
  expect(demander).toHaveBeenCalledTimes(1);
});

test.each<[Statut["raison"], string]>([
  ["ia_indisponible", "l'IA ne répond pas"],
  ["trop_de_demandes", "trop de demandes"],
  ["limite", "La limite de préparations est atteinte pour aujourd'hui"],
  ["espace_verrouille", "s'est verrouillé"],
  ["interrompue", "s'est arrêtée"],
])("« Erreur » dit la raison (%s) et propose « Réessayer »", async (raison, texte) => {
  await montrer(<InfosSuivies document={document_(erreur(raison))} />);
  expect(page.textContent).toContain("Erreur");
  expect(page.textContent).toContain(texte);
  expect(reessayer().textContent).toContain("Réessayer");
  expect(demander).not.toHaveBeenCalled();
});

test("qui ne peut pas modifier le document voit la raison, sans « Réessayer »", async () => {
  await montrer(<InfosSuivies document={document_(erreur("ia_indisponible"), ID, false)} />);
  expect(page.textContent).toContain("l'IA ne répond pas");
  expect(page.querySelector("button")).toBeNull();
});

test("jamais préparé : « À préparer », sans rouge ni « Erreur », et « Réessayer » si on peut le modifier", async () => {
  const jamais: Statut = { statut: "a_preparer", raison: null };
  await montrer(<InfosSuivies document={document_(jamais)} />);
  expect(page.textContent).toContain("À préparer");
  expect(page.textContent).toContain("Ce document n'a pas encore été préparé.");
  expect(page.textContent).not.toContain("Erreur");
  expect(page.innerHTML).not.toContain("danger");
  expect(reessayer().textContent).toContain("Réessayer");
  await montrer(<InfosSuivies document={document_(jamais, ID, false)} />);
  expect(page.querySelector("button")).toBeNull();
  // Dans la liste, le mot suffit : 18 messages feraient peur.
  await montrer(<ListeDocuments documents={[document_(jamais)]} total={1} filtres={null} />);
  expect(page.textContent).toContain("À préparer");
  expect(page.textContent).not.toContain("pas encore été préparé");
  expect(demander).not.toHaveBeenCalled();
});

test("« Réessayer » relance, reprend le suivi, et le clavier n'est pas perdu", async () => {
  relancer.mockResolvedValue("commencee");
  repondre({ [ID]: { statut: "pret", raison: null } });
  await montrer(<InfosSuivies document={document_(erreur("ia_indisponible"))} />);
  reessayer().focus();
  await cliquer();
  expect(relancer).toHaveBeenCalledWith(ID);
  expect(page.textContent).toContain("Préparation en cours");
  expect(page.contains(document.activeElement)).toBe(true);
  expect(document.activeElement).not.toBe(document.body);
  await passer(3_000);
  expect(page.textContent).toContain("Prêt");
});

test("« Réessayer » refusé : la limite, l'espace verrouillé ou une panne sont expliqués", async () => {
  await montrer(<InfosSuivies document={document_(erreur("ia_indisponible"))} />);
  relancer.mockRejectedValue(new Error("Réseau"));
  await cliquer();
  expect(page.textContent).toContain("Impossible de relancer la préparation");
  relancer.mockResolvedValue("verrouille");
  await cliquer();
  expect(page.textContent).toContain("Ouvrez-le, puis réessayez");
  expect(relire).toHaveBeenCalled();
  relancer.mockResolvedValue("limite");
  await cliquer();
  expect(page.textContent).toContain("La limite de préparations est atteinte pour aujourd'hui");
});

test("dans la liste : un suivi pour tous, et rien pour un document au statut illisible", async () => {
  const documents = [document_(EN_COURS), document_(undefined, AUTRE)];
  repondre({ [ID]: erreur("trop_de_demandes") });
  await montrer(<ListeDocuments documents={documents} total={2} filtres={null} />);
  const [premier, second] = page.querySelectorAll("li");
  expect(premier.textContent).toContain("En préparation");
  expect(second.textContent).not.toMatch(/préparation|Prêt|Erreur/);
  await passer(3_000);
  expect(demander).toHaveBeenCalledTimes(1);
  expect(premier.textContent).toContain("trop de demandes");
  expect(premier.textContent).toContain("Réessayer");
});

test("un document supprimé pendant sa préparation n'est plus suivi", async () => {
  await montrer(<InfosSuivies document={document_(EN_COURS)} />);
  repondre({});
  await passer(3_000);
  await passer(30_000);
  expect(demander).toHaveBeenCalledTimes(1);
  expect(page.textContent).not.toContain("En préparation");
});

test("une réponse partie avant une modification ne la remplace pas", async () => {
  await montrer(<InfosSuivies document={document_(EN_COURS)} />);
  let finir!: (reponse: unknown) => void;
  demander.mockReturnValueOnce(new Promise((suite) => (finir = suite)));
  await passer(3_000);
  await montrer(<InfosSuivies document={document_(EN_COURS)} />);
  finir({ ok: true, json: async () => ({ etat: "lus", statuts: { [ID]: { statut: "pret", raison: null } } }) });
  await passer(0);
  expect(page.textContent).toContain("En préparation");
  repondre({ [ID]: EN_COURS });
  await passer(3_000);
  expect(demander).toHaveBeenCalledTimes(2);
});

test("dans la liste, après « Réessayer », le clavier reprend au titre", async () => {
  relancer.mockResolvedValue("commencee");
  await montrer(<ListeDocuments documents={[document_(erreur("limite"))]} total={1} filtres={null} />);
  const bouton = [...page.querySelectorAll("button")].find((b) => b.textContent!.includes("Réessayer"))!;
  bouton.focus();
  await act(async () => bouton.click());
  expect(page.textContent).toContain("En préparation");
  expect(document.activeElement).toBe(page.querySelector("h2 a"));
});

test("« Réessayer » dans le volet met aussi la liste à jour", async () => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  relancer.mockResolvedValue("commencee");
  demander.mockRejectedValue(new Error("Réseau"));
  await montrer(<ListeDocuments documents={[document_(erreur("ia_indisponible"))]} total={1} filtres={null} />);
  await act(async () => page.querySelector<HTMLElement>("h2 a")!.click());
  const bouton = [...page.querySelectorAll<HTMLElement>("dialog button")].find((b) => b.textContent!.includes("la préparation de"))!;
  await act(async () => bouton.click());
  expect(page.querySelector("li")!.textContent).toContain("En préparation");
  expect(page.querySelector("li")!.textContent).not.toContain("Erreur");
});
