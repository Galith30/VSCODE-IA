// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const { espace, setFenetre } = vi.hoisted(() => ({
  espace: { etat: "verrouille" },
  setFenetre: vi.fn(),
}));
vi.mock("@/components/espace/contexte-espace", () => ({
  useEspace: () => ({ ...espace, setFenetre }),
}));

import { EtatEspace } from "@/components/espace/coffre";

let racine: Root;
let page: HTMLElement;
const afficher = (etat: string) =>
  act(async () => {
    espace.etat = etat;
    racine.render(<EtatEspace />);
  });
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  page = document.body.appendChild(document.createElement("div"));
  racine = createRoot(page);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  page.remove();
});

test("« Verrouillé » ouvre la fenêtre du code, puis « Ouvert » mène à l'espace", async () => {
  await afficher("verrouille");
  const bouton = page.querySelector("button")!;
  expect(bouton.textContent).toBe("Verrouillé : ouvrir mon espace personnel");
  bouton.focus();
  await act(async () => bouton.click());
  expect(setFenetre).toHaveBeenCalledWith("code");

  await afficher("ouvert");
  const lien = page.querySelector("a")!;
  expect(lien.getAttribute("href")).toBe("/bibliotheque/personnel");
  expect(lien.textContent).toBe("Ouvert : aller à mon espace personnel");
  // Le clavier ne se perd pas quand le bouton laisse sa place au lien.
  expect(document.activeElement).toBe(lien);
});

test("rien avant de connaître l'état, ni sans espace créé", async () => {
  for (const etat of ["chargement", "panne", "a_creer"]) {
    await afficher(etat);
    expect(page.textContent).toBe("");
  }
});
