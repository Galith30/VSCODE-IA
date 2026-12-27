// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), bfcacheId: "essai" }),
}));
vi.mock("next/link", () => ({
  default: (lien: { href: string; children: React.ReactNode }) => (
    <a href={lien.href}>{lien.children}</a>
  ),
}));

import { NouveauDocument } from "@/app/(application)/documents/nouveau/formulaire-document";
import { Champ } from "@/components/champ";
import { FormulaireCompte } from "@/components/formulaire-compte";

const FACTURATION = "11111111-1111-4111-8111-111111111111";

let racine: Root;
let page: HTMLElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  page = document.body.appendChild(document.createElement("div"));
  racine = createRoot(page);
});

afterEach(async () => {
  await act(async () => racine.unmount());
  page.remove();
  vi.unstubAllGlobals();
});

const trouver = <Case extends HTMLElement>(selecteur: string) =>
  page.querySelector<Case>(selecteur)!;

/** Un événement seul : l'écran est redessiné avant le suivant, comme pour une vraie personne. */
const emettre = (element: HTMLElement, type: string) =>
  act(async () => {
    element.dispatchEvent(new Event(type, { bubbles: true }));
  });

/** Ce que fait le navigateur : il change la case sans passer par React. */
function remplir(element: HTMLInputElement | HTMLTextAreaElement, valeur: string) {
  const { set } = Object.getOwnPropertyDescriptor(
    Object.getPrototypeOf(element),
    "value",
  )!;
  set!.call(element, valeur);
}

async function taper(selecteur: string, valeur: string) {
  const element = trouver<HTMLInputElement>(selecteur);
  remplir(element, valeur);
  await emettre(element, "input");
}

/** Choisir dans une liste envoie « input », puis « change ». */
async function choisir(selecteur: string, valeur: string) {
  const liste = trouver<HTMLSelectElement>(selecteur);
  liste.value = valeur;
  await emettre(liste, "input");
  await emettre(liste, "change");
}

const cliquer = (element: HTMLElement) =>
  act(async () => {
    element.click();
  });

const bouton = (nom: string) =>
  [...page.querySelectorAll("button")].find(
    (element) => element.textContent?.trim() === nom,
  )!;

const afficherAjout = () =>
  act(async () =>
    racine.render(
      <NouveauDocument categories={[{ id: FACTURATION, nom: "Facturation" }]} />,
    ),
  );

test("la catégorie choisie reste choisie", async () => {
  await afficherAjout();
  await choisir("#document-categorie", FACTURATION);
  expect(trouver<HTMLSelectElement>("#document-categorie").value).toBe(FACTURATION);
});

test("après un refus, choisir une catégorie la garde et efface son erreur", async () => {
  await afficherAjout();
  await cliquer(bouton("Ajouter le document"));
  expect(page.textContent).toContain("Choisissez une catégorie.");
  expect(page.textContent).toContain("3 champs à corriger");

  await choisir("#document-categorie", FACTURATION);
  expect(trouver<HTMLSelectElement>("#document-categorie").value).toBe(FACTURATION);
  expect(page.textContent).not.toContain("Choisissez une catégorie.");
  expect(page.textContent).toContain("2 champs à corriger");

  await taper("#document-titre", "Relances");
  await taper("#document-texte", "Un texte");
  expect(page.textContent).not.toContain("à corriger");
});

test("retirer un mot-clé efface l'erreur du sixième", async () => {
  await afficherAjout();
  await taper("#document-titre", "Relances");
  await taper("#document-texte", "Un texte");
  await choisir("#document-categorie", FACTURATION);
  for (const mot of ["un", "deux", "trois", "quatre", "cinq"]) {
    await taper("#document-motsCles", mot);
    await cliquer(bouton("Ajouter ce mot-clé"));
  }
  await taper("#document-motsCles", "six");
  await cliquer(bouton("Ajouter le document"));
  expect(page.textContent).toContain("1 champ à corriger");

  await cliquer(bouton("Retirer un"));
  expect(page.textContent).not.toContain("1 champ à corriger");
  expect(page.textContent).not.toContain("Vous avez déjà 5 mots-clés");
});

function Connexion({ erreur }: { erreur?: string }) {
  const [email, setEmail] = useState("");
  const [etat] = useState({ erreurs: { email: erreur } });
  return (
    <FormulaireCompte
      prefixe="essai"
      etat={etat}
      action={() => {}}
      enCours={false}
      libelles={{ email: "E-mail" }}
      bouton="Se connecter"
      boutonEnCours="Connexion…"
    >
      <Champ
        id="essai-email"
        name="email"
        libelle="E-mail"
        value={email}
        onValeur={setEmail}
        erreur={etat.erreurs.email}
      />
      <output>{email}</output>
    </FormulaireCompte>
  );
}

test("le remplissage par le navigateur est gardé et efface l'erreur", async () => {
  await act(async () => racine.render(<Connexion erreur="E-mail incorrect." />));
  const champ = trouver<HTMLInputElement>("#essai-email");
  remplir(champ, "lea@example.invalid");
  await emettre(champ, "input");
  await emettre(champ, "change");
  expect(champ.value).toBe("lea@example.invalid");
  expect(trouver("output").textContent).toBe("lea@example.invalid");
  expect(page.textContent).not.toContain("E-mail incorrect.");
});

test("une case remplie avant que React soit prêt est lue", async () => {
  const { renderToString } = await import("react-dom/server");
  const { hydrateRoot } = await import("react-dom/client");
  await act(async () => racine.unmount());
  page.innerHTML = renderToString(<Connexion />);
  trouver<HTMLInputElement>("#essai-email").value = "lea@example.invalid";
  await act(async () => {
    racine = hydrateRoot(page, <Connexion />);
  });
  expect(trouver("output").textContent).toBe("lea@example.invalid");
});
