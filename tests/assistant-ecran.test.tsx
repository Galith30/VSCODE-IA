// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { demanderConnexion } = vi.hoisted(() => ({ demanderConnexion: vi.fn() }));
vi.mock("@/lib/demander-connexion", () => ({ demanderConnexion }));

import { Assistant } from "@/app/(application)/assistant/assistant";
import type { Evenement } from "@/lib/assistant/echange";

let racine: Root;
let page: HTMLElement;
let sortie: ReadableStreamDefaultController<Uint8Array>;
const serveur = vi.fn();
const copier = vi.fn();

beforeEach(async () => {
  vi.resetAllMocks();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", serveur);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: copier } });
  serveur.mockImplementation(async () => new Response(new ReadableStream({ start: (s) => void (sortie = s) })));
  page = document.body.appendChild(document.createElement("div"));
  racine = createRoot(page);
  await act(async () => racine.render(<Assistant />));
});
afterEach(async () => {
  await act(async () => racine.unmount());
  page.remove();
  vi.unstubAllGlobals();
});

const pause = () => new Promise((finir) => setTimeout(finir, 5));
const brut = (texte: string) => act(async () => { sortie.enqueue(new TextEncoder().encode(texte)); await pause(); });
const recevoir = (...evenements: Evenement[]) => brut(evenements.map((e) => `${JSON.stringify(e)}\n`).join(""));
const champ = () => page.querySelector("textarea")!;
const bouton = (nom: string) => [...page.querySelectorAll("button")].find((b) => b.textContent === nom);
const ecrire = (texte: string) => act(async () => {
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(champ(), texte);
  champ().dispatchEvent(new Event("input", { bubbles: true }));
});
const touche = (options: KeyboardEventInit = {}) => act(async () => {
  champ().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, ...options }));
  await pause();
});
const poser = async (texte = "Un congé ?") => { await ecrire(texte); await touche(); };
const contient = (texte: string) => expect(page.textContent).toContain(texte);
const absent = (texte: string) => expect(page.textContent).not.toContain(texte);
const source = { id: "d1", titre: "Congés et absences", visibilite: "partage" } as const;

it("la page vide présente l'assistant, sa portée et 4 questions", async () => {
  contient("Interroge : Partagés uniquement");
  contient("Que voulez-vous savoir ?");
  expect(page.querySelectorAll("li button")).toHaveLength(4);
  expect(bouton("Envoyer")!.disabled).toBe(true);
  await act(async () => { page.querySelector<HTMLButtonElement>("li button")!.click(); await pause(); });
  expect(JSON.parse(serveur.mock.calls[0][1].body)).toEqual({ question: "Comment facture-t-on un client indépendant ?" });
});

it("cherche avec la constellation, écrit le texte, puis montre les sources", async () => {
  await poser();
  contient("Je cherche dans les documents…");
  const points = [...page.querySelectorAll<SVGElement>(".animate-etoile")];
  expect(points.map((p) => p.style.animationDelay)).toEqual(["0s", "0.35s", "0.7s", "1.05s"].map((d) => expect.stringMatching(new RegExp(`^${d.replace("s", "")}0*\\d*s$`))));
  contient("Réponse en cours");
  await recevoir({ type: "debut" });
  contient("Je cherche dans les documents…");
  await recevoir({ type: "texte", texte: "Écrivez à " });
  absent("Je cherche dans les documents…");
  contient("Écrivez à");
  absent("Sources");
  await recevoir({ type: "texte", texte: "Sophie." });
  contient("Écrivez à Sophie.");
  absent("Copier la réponse");
  await recevoir({ type: "sources", sources: [source] }, { type: "fin", etat: "repondu" });
  contient("Sources");
  contient("PartagéCongés et absences");
  contient("Réponse terminée");
  absent("Personnel");
});

it("animations réduites : la constellation est immobile", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  expect(css.split("prefers-reduced-motion: reduce")[1]).toMatch(/\.animate-etoile[^{]*\{\s*animation: none/);
});

it("à l'aveu, aucune source ni copie, et rien de rouge", async () => {
  await poser();
  await recevoir({ type: "debut" }, { type: "fin", etat: "introuvable" });
  contient("Je n'ai pas trouvé cette information dans les documents de NexaWorks.");
  absent("Sources");
  absent("Copier");
  expect(page.querySelector('[role="alert"]')).toBeNull();
});

it("copie le texte de la réponse", async () => {
  await poser();
  await recevoir({ type: "texte", texte: "- Un\n- Deux\n" }, { type: "sources", sources: [source] }, { type: "fin", etat: "repondu" });
  copier.mockRejectedValueOnce(new Error("refusé"));
  await act(async () => bouton("Copier la réponse")!.click());
  contient("Impossible de copier.");
  await act(async () => bouton("Copier la réponse")!.click());
  expect(copier).toHaveBeenLastCalledWith("- Un\n- Deux");
  contient("Réponse copiée");
});

it("le texte reçu n'est jamais lu comme du HTML", async () => {
  await poser();
  await recevoir({ type: "texte", texte: '<img src="https://ailleurs.example/x"> [lien](https://x)' });
  expect(page.querySelector("img")).toBeNull();
  contient('<img src="https://ailleurs.example/x"> [lien](https://x)');
});

it("plus de 2 000 caractères : refusée, et le texte reste", async () => {
  await ecrire("a".repeat(2_001));
  contient("Votre question est trop longue. Raccourcissez-la pour l'envoyer.");
  expect(bouton("Envoyer")!.disabled).toBe(true);
  await touche();
  expect(serveur).not.toHaveBeenCalled();
  expect(champ().value).toHaveLength(2_001);
  await ecrire("a".repeat(2_000));
  absent("trop longue");
  await touche();
  expect(serveur).toHaveBeenCalledTimes(1);
});

it("Maj + Entrée va à la ligne, et une seule question part à la fois", async () => {
  await ecrire("Un congé ?");
  await touche({ shiftKey: true });
  expect(serveur).not.toHaveBeenCalled();
  await touche();
  expect(champ().value).toBe("");
  await poser("Autre ?");
  expect(serveur).toHaveBeenCalledTimes(1);
  expect(champ().value).toBe("Autre ?");
  await recevoir({ type: "fin", etat: "introuvable" });
  await touche();
  expect(serveur).toHaveBeenCalledTimes(2);
  // La nouvelle question remplace la précédente.
  contient("Autre ?");
  absent("Un congé ?");
});

it.each([
  ["QUOTA_ATTEINT", "limite de 30 questions", false], ["PLAFOND_ATTEINT", "limite d'utilisation", false],
  ["TROP_DE_QUESTIONS", "Réessayez dans une minute.", false], ["IA_INDISPONIBLE", "L'assistant est indisponible", true],
] as const)("%s : son message, et la question revient dans le champ", async (code, message, rouge) => {
  await poser();
  await recevoir({ type: "debut" }, { type: "erreur", code });
  contient(message);
  expect(champ().value).toBe("Un congé ?");
  expect(page.querySelector('[role="alert"]') !== null).toBe(rouge);
  expect(bouton("Envoyer")!.disabled).toBe(false);
});

it("une panne au milieu du texte : une erreur, jamais l'aveu", async () => {
  await poser();
  await recevoir({ type: "texte", texte: "Écrivez à" });
  await act(async () => { sortie.close(); await pause(); });
  contient("L'assistant est indisponible");
  absent("Je n'ai pas trouvé");
  absent("Écrivez à");
  expect(champ().value).toBe("Un congé ?");
});

it("réseau figé : l'attente s'arrête, et la question revient", async () => {
  const coupure = new AbortController();
  const delai = vi.spyOn(AbortSignal, "timeout").mockReturnValue(coupure.signal);
  await poser();
  expect(delai.mock.calls[0][0]).toBeGreaterThan(30_000);
  expect(serveur.mock.calls[0][1].signal).toBe(coupure.signal);
  await act(async () => { sortie.error(new DOMException("x", "TimeoutError")); await pause(); });
  contient("L'assistant est indisponible");
  expect(champ().value).toBe("Un congé ?");
  delai.mockRestore();
});

it("rien ne change après la fin, et une ligne coupée en deux est recollée", async () => {
  await poser();
  await brut('{"type":"texte","texte":"Voi');
  await brut('ci"}\n{"type":"fin","etat":"repondu"}\n{"type":"erreur","code":"IA_INDISPONIBLE"}\n');
  contient("Voici");
  absent("indisponible");
});

it("session finie : retour à la connexion", async () => {
  await poser();
  await recevoir({ type: "erreur", code: "SESSION_EXPIREE" });
  expect(demanderConnexion).toHaveBeenCalledTimes(1);
});
