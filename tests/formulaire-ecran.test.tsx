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

// Le moteur des PDF ne tourne pas ici : on choisit ce que donne la lecture.
const lirePdf = vi.hoisted(() => vi.fn());
vi.mock("@/lib/pdf/lire-pdf", () => ({ lirePdf }));
vi.mock("@/components/espace/contexte-espace", () => import("./faux-espace"));

import { FormulaireDocument } from "@/app/(application)/documents/formulaire-document";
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
      <FormulaireDocument categories={[{ id: FACTURATION, nom: "Facturation" }]} visibiliteDemandee="partage" />,
    ),
  );

const collerUnTexte = () =>
  cliquer(trouver<HTMLInputElement>('input[value="texte"]'));

test("la catégorie choisie reste choisie", async () => {
  await afficherAjout();
  await choisir("#document-categorie", FACTURATION);
  expect(trouver<HTMLSelectElement>("#document-categorie").value).toBe(FACTURATION);
});

test("après un refus, choisir une catégorie la garde et efface son erreur", async () => {
  await afficherAjout();
  await collerUnTexte();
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
  await collerUnTexte();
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

/** Choisir un fichier dans la fenêtre de l'ordinateur, puis attendre sa lecture. */
async function choisirFichier(contenu: string, nom: string, taille?: number) {
  const fichier = new File([contenu], nom);
  if (taille) Object.defineProperty(fichier, "size", { value: taille });
  const champ = trouver<HTMLInputElement>('input[type="file"]');
  Object.defineProperty(champ, "files", {
    configurable: true,
    value: [fichier],
  });
  await emettre(champ, "change");
  await act(() => new Promise((finir) => setTimeout(finir, 50)));
}
const titre = () => trouver<HTMLInputElement>("#document-titre").value;

test("un fichier remplit le titre, sans remplacer un titre tapé à la main", async () => {
  await afficherAjout();
  await choisirFichier("Un texte", "Relances.txt");
  expect(titre()).toBe("Relances");
  await choisirFichier("Un texte", "Congés.md");
  expect(titre()).toBe("Congés");
  await taper("#document-titre", "Mon titre");
  await choisirFichier("Un texte", "Autre.txt");
  expect(titre()).toBe("Mon titre");
  expect(page.textContent).toContain("Autre.txt");
});

test("un fichier efface les erreurs du fichier et du titre", async () => {
  await afficherAjout();
  await cliquer(bouton("Ajouter le document"));
  expect(page.textContent).toContain("3 champs à corriger");
  expect(page.textContent).toContain("Choisissez un fichier.");
  await choisirFichier("Un texte", "Relances.txt");
  expect(page.textContent).toContain("1 champ à corriger");
  expect(page.textContent).not.toContain("Choisissez un fichier.");
});

test("un fichier refusé dit pourquoi et ne touche pas au titre", async () => {
  await afficherAjout();
  await choisirFichier("PK", "Note.docx");
  expect(page.textContent).toContain("Ce format n'est pas accepté.");
  expect(titre()).toBe("");
  await cliquer(bouton("Ajouter le document"));
  expect(page.textContent).toContain("Ce format n'est pas accepté.");
});

const NOM_LONG = `${"a".repeat(240)}.docx`;
test.each([
  ["format", "Note.docx", "PK", "Ce format n'est pas accepté.", undefined, "1 Ko"],
  ["nom très long", NOM_LONG, "PK", "Ce format n'est pas accepté.", undefined, "1 Ko"],
  ["taille", "Lourd.txt", "a", "Ce fichier dépasse 20 Mo.", 21 * 1024 * 1024, "21 Mo"],
  ["texte trop long", "Long.txt", "a".repeat(500_001), "Ce document est trop long.", undefined, "489 Ko"],
  ["scan", "Scan.pdf", "%PDF-", "Ce PDF ne contient pas de texte lisible", undefined, "1 Ko"],
  ["PDF illisible", "Abîmé.pdf", "%PDF-", "Ce PDF n'a pas pu être lu.", undefined, "1 Ko"],
])("refus (%s) : le nom et la taille restent, rien ne part", async (_, nom, contenu, raison, taille, affichee) => {
  const envoyer = vi.fn();
  vi.stubGlobal("fetch", envoyer);
  vi.stubGlobal("XMLHttpRequest", envoyer);
  lirePdf.mockResolvedValue({ etat: nom === "Scan.pdf" ? "scanne" : "illisible" });
  await afficherAjout();
  await choisirFichier(contenu, nom, taille);
  const cadre = () => trouver(".border-dashed").textContent;
  expect(cadre()).toContain(nom);
  expect(cadre()).toMatch(new RegExp(`${affichee} ·\\s*Refusé`));
  expect(cadre()).not.toContain("Texte lu");
  expect(trouver("#document-fichier-erreur").textContent).toContain(raison);
  expect(titre()).toBe("");

  // Même avec tout le reste rempli, il ne part pas.
  await taper("#document-titre", "Mon titre");
  await choisir("#document-categorie", FACTURATION);
  await cliquer(bouton("Ajouter le document"));
  expect(envoyer).not.toHaveBeenCalled();
  expect(page.textContent).toContain("1 champ à corriger");
  expect(cadre()).toContain(nom);

  await cliquer(bouton("Retirer le fichier"));
  expect(page.textContent).not.toContain(nom);
  expect(page.textContent).not.toContain(raison);
});

test("un autre fichier remplace le fichier refusé", async () => {
  await afficherAjout();
  await choisirFichier("PK", "Note.docx");
  await choisirFichier("Un texte", "Relances.txt");
  expect(page.textContent).not.toContain("Note.docx");
  expect(page.textContent).not.toContain("Refusé");
  expect(page.textContent).toContain("Texte lu");
  expect(titre()).toBe("Relances");
});

test("passer de fichier à texte garde les deux et oublie l'erreur de l'autre", async () => {
  await afficherAjout();
  await cliquer(bouton("Ajouter le document"));
  await collerUnTexte();
  expect(page.textContent).toContain("2 champs à corriger");
  await taper("#document-texte", "Mon texte");
  await cliquer(trouver('input[value="fichier"]'));
  await choisirFichier("Un texte", "Relances.txt");
  await collerUnTexte();
  expect(trouver<HTMLTextAreaElement>("#document-texte").value).toBe("Mon texte");
  await cliquer(trouver('input[value="fichier"]'));
  expect(page.textContent).toContain("Relances.txt");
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
