// @vitest-environment jsdom
import Link from "next/link";
import { act, type ComponentProps } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const { push, replace, refresh, supprimer, suivi } = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  supprimer: vi.fn(),
  suivi: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace, refresh, bfcacheId: "essai" }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href} onClick={(e) => (e.preventDefault(), suivi(href))}>{children}</a>
  ),
}));
vi.mock("@/app/(application)/admin/actions", () => ({}));
vi.mock("@/app/(application)/documents/actions", () => ({ supprimer }));
vi.mock("@/components/espace/contexte-espace", () => import("./faux-espace"));

import { FormulaireDocument } from "@/app/(application)/documents/formulaire-document";
import { ActionsDocument } from "@/components/documents/actions-document";
import { FournisseurMessage } from "@/components/message-flottant";
import { ouvrirPage } from "@/lib/ouvrir-page";

import { relire } from "./faux-espace";

const ID = "6f1c1c0e-5f0b-4c39-9f0b-0d6b6f0c7a11";
const FACTURATION = { id: "11111111-1111-4111-8111-111111111111", nom: "Facturation" };
const PROCEDURES = { id: "22222222-2222-4222-8222-222222222222", nom: "Procédures" };
type Document = NonNullable<ComponentProps<typeof FormulaireDocument>["document"]>;
const texteColle: Document = {
  id: ID, titre: "Relances", texte: "J+35", format: "texte", nom_fichier: null, visibilite: "partage", categorie: FACTURATION, mots_cles: ["tva"],
};

let racine: Root;
let page: HTMLElement;
const envoyer = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", envoyer);
  // jsdom ne connaît pas les fenêtres.
  HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
  HTMLDialogElement.prototype.close ??= function () { this.open = false; };
  page = document.body.appendChild(document.createElement("div"));
  racine = createRoot(page);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  page.remove();
  vi.unstubAllGlobals();
});

const trouver = <Case extends HTMLElement>(selecteur: string) => page.querySelector<Case>(selecteur)!;
const bouton = (nom: string) =>
  [...page.querySelectorAll<HTMLElement>("button, a")].find((e) => e.textContent?.trim() === nom)!;
const cliquer = (element: HTMLElement, options: MouseEventInit = {}) =>
  act(async () => {
    element.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...options }));
  });
async function taper(selecteur: string, valeur: string) {
  const element = trouver<HTMLInputElement>(selecteur);
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), "value")!.set!.call(element, valeur);
  await act(async () => { element.dispatchEvent(new Event("input", { bubbles: true })); });
}
async function choisirFichier(contenu: string, nom: string) {
  const champ = trouver<HTMLInputElement>('input[type="file"]');
  Object.defineProperty(champ, "files", { configurable: true, value: [new File([contenu], nom)] });
  await act(async () => { champ.dispatchEvent(new Event("change", { bubbles: true })); });
  await act(() => new Promise((finir) => setTimeout(finir, 50)));
}
const afficher = (document?: Document) =>
  act(async () =>
    racine.render(
      <>
        <FormulaireDocument categories={[FACTURATION, PROCEDURES]} document={document} />
        <Link href="/bibliotheque">Menu</Link>
        <a href="#contenu">Aller au contenu</a>
        <button type="button" data-quitte="" onClick={() => suivi("deconnexion")}>Se déconnecter</button>
      </>,
    ),
  );
const repondre = (corps: object) => envoyer.mockResolvedValue({ ok: true, json: async () => corps });
const demande = () => page.textContent!.includes("Quitter sans enregistrer ?");
/** Fermer ou recharger l'onglet : « vrai » si le navigateur demande. */
const retenu = () => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }));

test("le formulaire est rempli, puis envoie les changements", async () => {
  await afficher(texteColle);
  expect(trouver<HTMLInputElement>("[name=titre]").value).toBe("Relances");
  expect(trouver<HTMLTextAreaElement>("[name=texte]").value).toBe("J+35");
  expect(trouver<HTMLSelectElement>("[name=categorie]").value).toBe(FACTURATION.id);
  expect(page.textContent).toContain("Retirer tva");
  expect(page.textContent).not.toContain("Importer un fichier");

  await taper("[name=texte]", "J+45");
  repondre({ etat: "modifie" });
  await cliquer(bouton("Enregistrer les modifications"));
  const [adresse, { method, body }] = envoyer.mock.calls[0];
  expect([adresse, method]).toEqual([`/api/documents/${ID}`, "PUT"]);
  expect(JSON.parse(body)).toEqual({ titre: "Relances", texte: "J+45", categorie: FACTURATION.id, motsCles: ["tva"] });
  expect(replace).toHaveBeenCalledWith(`/documents/${ID}`);
  expect(refresh).toHaveBeenCalled();
});

test("chaque formulaire gardé en mémoire a ses propres identifiants", async () => {
  await afficher(texteColle);
  const identifiants = [...page.querySelectorAll("form [id]")].map((element) => element.id);
  expect(identifiants.length).toBeGreaterThan(4);
  for (const identifiant of identifiants) expect(identifiant).toContain(ID);
  await taper("[name=titre]", " ");
  await cliquer(bouton("Enregistrer les modifications"));
  await cliquer(bouton("Titre"));
  expect(document.activeElement).toBe(trouver("[name=titre]"));
});

test("un refus, une panne et un document disparu gardent la saisie", async () => {
  await afficher(texteColle);
  await taper("[name=texte]", " ");
  await cliquer(bouton("Enregistrer les modifications"));
  expect(page.textContent).toContain("Le texte est vide.");
  expect(envoyer).not.toHaveBeenCalled();
  await taper("[name=texte]", "J+45");
  for (const [etat, message] of [
    ["panne", "Impossible d'enregistrer les modifications."],
    ["introuvable", "Ce contenu n'existe pas"],
  ]) {
    repondre({ etat });
    await cliquer(bouton("Enregistrer les modifications"));
    expect(page.textContent).toContain(message);
  }
  envoyer.mockRejectedValue(new Error("Réseau"));
  await cliquer(bouton("Enregistrer les modifications"));
  expect(page.textContent).toContain("Le serveur ne répond pas.");
  expect(trouver<HTMLTextAreaElement>("[name=texte]").value).toBe("J+45");
  expect(replace).not.toHaveBeenCalled();
});

test("un fichier non remplacé n'envoie pas de texte", async () => {
  await afficher({ ...texteColle, format: "pdf" });
  expect(page.textContent).toContain("Fichier actuel : Relances.pdf");
  expect(page.textContent).not.toContain("Coller un texte");
  await taper("[name=titre]", "Relances 2027");
  repondre({ etat: "modifie" });
  await cliquer(bouton("Enregistrer les modifications"));
  expect(JSON.parse(envoyer.mock.calls[0][1].body)).toEqual({
    titre: "Relances 2027", categorie: FACTURATION.id, motsCles: ["tva"],
  });
});

const titre = () => trouver<HTMLInputElement>("[name=titre]").value;
const CHANGE = "Le titre a pris le nom du nouveau fichier.";

test("un nouveau fichier donne son nom au titre, et l'ancien titre se reprend", async () => {
  await afficher({ ...texteColle, format: "pdf", nom_fichier: "Guide d'origine.pdf" });
  expect(page.textContent).toContain("Fichier actuel : Guide d'origine.pdf");
  expect(bouton("Remplacer le fichier")).toBeTruthy();
  // Un fichier refusé ne change pas le titre, et bloque l'enregistrement.
  await choisirFichier("PK", "Note.docx");
  await cliquer(bouton("Enregistrer les modifications"));
  expect(page.textContent).toContain("Ce format n'est pas accepté.");
  expect(envoyer).not.toHaveBeenCalled();
  expect(titre()).toBe("Relances");

  await choisirFichier("Un texte", "Congés.txt");
  expect(titre()).toBe("Congés");
  expect(page.textContent).toContain(CHANGE);
  await cliquer(bouton("Reprendre l'ancien titre"));
  expect(titre()).toBe("Relances");
  expect(document.activeElement).toBe(trouver("[name=titre]"));
  expect(page.textContent).not.toContain(CHANGE);

  // Tapé à la main entre deux fichiers : c'est lui qu'on reprend.
  await taper("[name=titre]", "Mon titre");
  await choisirFichier("Un texte", "Autre.txt");
  await choisirFichier("Un texte", "Encore.md");
  expect(titre()).toBe("Encore");
  await cliquer(bouton("Reprendre l'ancien titre"));
  expect(titre()).toBe("Mon titre");
});

test("« Retirer » le nouveau fichier rend l'ancien titre, sauf s'il a été retapé", async () => {
  await afficher({ ...texteColle, format: "pdf" });
  // Un ancien fichier, sans nom gardé : son titre.
  expect(page.textContent).toContain("Fichier actuel : Relances.pdf");
  await choisirFichier("Un texte", "Autre.txt");
  await cliquer(bouton("Retirer le fichier"));
  expect(titre()).toBe("Relances");
  await cliquer(bouton("Menu"));
  expect(demande()).toBe(false);
  await choisirFichier("Un texte", "Autre.txt");
  await taper("[name=titre]", "À la main");
  await cliquer(bouton("Retirer le fichier"));
  expect(titre()).toBe("À la main");
  expect(page.textContent).not.toContain(CHANGE);
  // Un fichier du même nom que le titre : rien n'a changé, même en tapant ensuite.
  await choisirFichier("Un texte", "À la main.txt");
  await taper("[name=titre]", "À la main 2027");
  expect(page.textContent).not.toContain(CHANGE);
});

test("sans changement, on quitte librement ; avec, il faut confirmer", async () => {
  await afficher(texteColle);
  expect(retenu()).toBe(false);
  await cliquer(bouton("Annuler"));
  expect(suivi).toHaveBeenLastCalledWith(`/documents/${ID}`);

  suivi.mockClear();
  await taper("[name=titre]", "Autre");
  expect(retenu()).toBe(true);
  for (const nom of ["Annuler", "Menu", "Se déconnecter"]) {
    await cliquer(bouton(nom));
    expect(demande()).toBe(true);
    expect(document.activeElement?.textContent).toBe("Rester sur la page");
    await cliquer(bouton("Rester sur la page"));
    expect(demande()).toBe(false);
  }
  expect(suivi).not.toHaveBeenCalled();
  expect(trouver<HTMLInputElement>("[name=titre]").value).toBe("Autre");

  await cliquer(bouton("Se déconnecter"));
  await cliquer(bouton("Quitter"));
  expect(suivi.mock.calls).toEqual([["deconnexion"]]);
  // La déconnexion a échoué : la page est toujours là, et toujours surveillée.
  await cliquer(bouton("Menu"));
  expect(demande()).toBe(true);
  await cliquer(bouton("Quitter"));
  expect(suivi).toHaveBeenLastCalledWith("/bibliotheque");
});

test("pendant l'envoi, on part sans question : la demande est déjà partie", async () => {
  await afficher(texteColle);
  await taper("[name=titre]", "Autre");
  let finir: (reponse: object) => void = () => {};
  envoyer.mockReturnValue(new Promise((fin) => { finir = fin; }));
  await cliquer(bouton("Enregistrer les modifications"));
  await cliquer(bouton("Menu"));
  expect(demande()).toBe(false);
  expect(suivi).toHaveBeenLastCalledWith("/bibliotheque");
  // L'envoi a échoué et la page est encore là : elle est de nouveau surveillée.
  await act(async () => finir({ ok: true, json: async () => ({ etat: "panne" }) }));
  await cliquer(bouton("Menu"));
  expect(demande()).toBe(true);
});

test("revenir à la valeur d'origine, un autre onglet et un lien interne ne demandent rien", async () => {
  await afficher(texteColle);
  await taper("[name=titre]", "Autre");
  await cliquer(bouton("Menu"), { ctrlKey: true });
  await cliquer(bouton("Aller au contenu"));
  expect(demande()).toBe(false);
  await taper("[name=titre]", "Relances");
  await cliquer(bouton("Menu"));
  expect(demande()).toBe(false);
  expect(retenu()).toBe(false);
});

test("le formulaire d'ajout demande aussi, même pour un mot-clé pas encore validé", async () => {
  await afficher();
  await cliquer(bouton("Menu"));
  expect(demande()).toBe(false);
  await taper("[name=motsCles]", "tva");
  await cliquer(bouton("Menu"));
  expect(demande()).toBe(true);
});

test("la flèche Retour demande, puis repart au même endroit", async () => {
  const navigation = Object.assign(new EventTarget(), { traverseTo: vi.fn() });
  vi.stubGlobal("navigation", navigation);
  const reculer = async (options: object = {}) => {
    const evenement = Object.assign(new Event("navigate", { cancelable: true }), {
      navigationType: "traverse", destination: { key: "avant", sameDocument: true }, ...options,
    });
    await act(async () => { navigation.dispatchEvent(evenement); });
    return evenement.defaultPrevented;
  };
  await afficher(texteColle);
  expect(await reculer()).toBe(false);
  await taper("[name=titre]", "Autre");
  expect(await reculer({ navigationType: "push" })).toBe(false);
  // Hors de l'application, le navigateur demande lui-même.
  expect(await reculer({ destination: { key: "x", sameDocument: false } })).toBe(false);
  expect(await reculer()).toBe(true);
  await cliquer(bouton("Quitter"));
  expect(navigation.traverseTo).toHaveBeenCalledWith("avant");
  expect(await reculer()).toBe(false);
});

const afficherActions = (surSaPage = false, visibilite: "partage" | "personnel" = "partage") =>
  act(async () => racine.render(
      <FournisseurMessage>
        <ActionsDocument document={{ id: ID, titre: "Relances", modifiable: true, visibilite, categorie: { id: "c1", nom: "Facturation" } }} surSaPage={surSaPage} />
      </FournisseurMessage>,
    ));

test("« Annuler » ne supprime rien ; confirmer supprime et relit la liste", async () => {
  await afficherActions();
  await cliquer(bouton("Supprimer Relances"));
  expect(page.textContent).toContain("Supprimer « Relances » ?");
  expect(page.textContent).toContain("Il disparaîtra de la bibliothèque, avec son fichier.");
  expect(document.activeElement?.textContent).toBe("Annuler");
  await cliquer(bouton("Annuler"));
  expect(supprimer).not.toHaveBeenCalled();
  expect(page.querySelector("dialog")).toBeNull();

  supprimer.mockResolvedValue("supprime");
  await cliquer(bouton("Supprimer Relances"));
  await cliquer(bouton("Supprimer"));
  expect(supprimer).toHaveBeenCalledWith(ID);
  expect(refresh).toHaveBeenCalled();
  expect(replace).not.toHaveBeenCalled();

  // Le message attend que la fenêtre soit partie avec le document.
  expect(page.textContent).not.toContain("Document supprimé.");
  await act(async () => racine.render(<FournisseurMessage>{null}</FournisseurMessage>));
  expect(page.textContent).toContain("Document supprimé.");
});

test("sur sa page, la suppression ramène à la bibliothèque", async () => {
  supprimer.mockResolvedValue("supprime");
  await afficherActions(true);
  await cliquer(bouton("Supprimer Relances"));
  await cliquer(bouton("Supprimer"));
  expect(replace).toHaveBeenCalledWith("/bibliotheque");
});

test("un dossier personnel ramène à l'espace, et un espace verrouillé se dit", async () => {
  await afficherActions(true, "personnel");
  repondre({ etat: "verrouille" });
  await cliquer(bouton("Télécharger Relances"));
  expect(page.textContent).toContain("Votre espace personnel est verrouillé.");
  await cliquer(bouton("Supprimer Relances"));
  expect(page.textContent).toContain("Il disparaîtra de votre espace personnel, avec son fichier.");
  supprimer.mockResolvedValueOnce("verrouille").mockResolvedValueOnce("supprime");
  await cliquer(bouton("Supprimer"));
  expect(relire).toHaveBeenCalledTimes(2);
  await cliquer(bouton("Supprimer"));
  expect(replace).toHaveBeenCalledWith("/bibliotheque/personnel");
});

test("une panne reste dans la fenêtre, et on peut réessayer", async () => {
  await afficherActions();
  await cliquer(bouton("Supprimer Relances"));
  supprimer.mockRejectedValueOnce(new Error("Réseau")).mockResolvedValueOnce("introuvable");
  await cliquer(bouton("Supprimer"));
  expect(page.textContent).toContain("Impossible de supprimer ce document.");
  await cliquer(bouton("Supprimer"));
  expect(page.textContent).toContain("Ce contenu n'existe pas");
  expect(refresh).not.toHaveBeenCalled();
  await cliquer(bouton("Annuler"));
  expect(refresh).toHaveBeenCalled();
});

test("un texte collé se télécharge en .txt ; une panne se dit et se réessaie", async () => {
  const enregistres: string[] = [];
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:essai", revokeObjectURL: () => {} }));
  const clic = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    enregistres.push(this.download);
  });
  await afficherActions();
  envoyer.mockRejectedValueOnce(new Error("Réseau"));
  await cliquer(bouton("Télécharger Relances"));
  expect(page.textContent).toContain("Impossible de télécharger ce document.");
  repondre({ etat: "texte", nom: "Relances.txt", texte: "J+35" });
  await cliquer(bouton("Télécharger Relances"));
  expect(envoyer).toHaveBeenLastCalledWith(`/api/documents/${ID}/fichier`, expect.anything());
  expect(enregistres).toEqual(["Relances.txt"]);
  expect(page.textContent).not.toContain("Impossible");
  clic.mockRestore();
});

// En dernier : une fois le départ lancé, il ne s'annule plus.
test("une déconnexion automatique n'est jamais retenue", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  await afficher(texteColle);
  await taper("[name=titre]", "Autre");
  expect(retenu()).toBe(true);
  void ouvrirPage("/connexion");
  expect(retenu()).toBe(false);
});
