// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const { relancer, refresh, demanderConnexion } = vi.hoisted(() => ({
  relancer: vi.fn(), refresh: vi.fn(), demanderConnexion: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("server-only", () => ({}));
vi.mock("@/components/espace/contexte-espace", () => import("./faux-espace"));
vi.mock("@/lib/demander-connexion", () => ({ demanderConnexion }));
vi.mock("@/app/(application)/admin/actions", () => ({}));
vi.mock("@/app/(application)/documents/actions", () => ({ relancer, supprimer: vi.fn() }));

import { PreparerDocuments } from "@/app/(application)/admin/preparer-documents";
import { DocumentsPartages } from "@/app/(application)/bibliotheque/documents-partages";
import type { ModeRecherche } from "@/lib/donnees/documents";

let racine: Root;
let page: HTMLElement;
const demander = vi.fn();
/** Les réponses du suivi, par document. */
let suivi: Record<string, { statut: string; raison: string | null } | undefined>;
beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", demander);
  suivi = {};
  relancer.mockResolvedValue("commencee");
  demander.mockImplementation(async (_: string, { body }: { body: string }) => {
    const [id] = JSON.parse(body).ids;
    const statut = id in suivi ? suivi[id] : { statut: "pret", raison: null };
    return { ok: true, json: async () => ({ etat: "lus", statuts: statut ? { [id]: statut } : {} }) };
  });
  page = document.body.appendChild(document.createElement("div"));
  racine = createRoot(page);
});
afterEach(async () => {
  await act(async () => racine.unmount());
  page.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const montrer = (ids: string[]) => act(async () => racine.render(<PreparerDocuments ids={ids} />));
const cliquer = () => act(async () => page.querySelector("button")!.click());
const passer = (duree: number) => act(async () => vi.advanceTimersByTimeAsync(duree));

test("prépare les documents un par un, montre l'avancement, puis met la page à jour", async () => {
  await montrer(["a", "b", "c"]);
  page.querySelector("button")!.focus();
  expect(page.textContent).toContain("Préparer les documents (3)");
  suivi.a = { statut: "en_preparation", raison: null };
  await cliquer();
  await passer(6_000);
  expect(page.textContent).toContain("1 sur 3");
  // Un second clic ne lance rien de plus, et le document suivant attend le premier.
  await cliquer();
  expect(relancer.mock.calls).toEqual([["a"]]);
  delete suivi.a;
  await passer(2_000);
  expect(page.textContent).toContain("2 sur 3");
  await passer(4_000);
  expect(relancer.mock.calls).toEqual([["a"], ["b"], ["c"]]);
  expect(page.textContent).toContain("3 documents sur 3 sont prêts.");
  expect(refresh).toHaveBeenCalledTimes(1);
  await montrer([]);
  expect(page.querySelector("button")).toBeNull();
  // Le bouton a disparu : le clavier est sur le résultat.
  expect(document.activeElement).toBe(page.querySelector("[role=status]"));
  expect(page.textContent).toContain("3 documents sur 3 sont prêts.");
});

test.each([
  ["la limite du jour", () => relancer.mockResolvedValueOnce("commencee").mockResolvedValue("limite"), "Reprenez demain"],
  ["une limite pendant la préparation", () => (suivi.b = { statut: "erreur", raison: "limite" }), "Reprenez demain"],
  ["l'IA coupée", () => (suivi.b = { statut: "erreur", raison: "ia_indisponible" }), "L'IA ne répond pas"],
  ["trop de demandes", () => (suivi.b = { statut: "erreur", raison: "trop_de_demandes" }), "trop de demandes"],
  ["le réseau coupé", () => relancer.mockResolvedValueOnce("commencee").mockRejectedValue(new Error()), "Vérifiez votre connexion"],
])("s'arrête et dit pourquoi : %s", async (_, provoquer, texte) => {
  provoquer();
  await montrer(["a", "b", "c"]);
  await cliquer();
  await passer(20_000);
  expect(relancer).toHaveBeenCalledTimes(2);
  expect(page.textContent).toContain("1 document sur 3 est prêt.");
  expect(page.querySelector("[role=alert]")!.textContent).toContain(texte);
  // La liste revient avec ceux qui restent : on peut reprendre.
  await montrer(["b", "c"]);
  expect(page.textContent).toContain("Préparer les documents (2)");
});

test("un document supprimé entre-temps est passé ; une session finie demande la connexion", async () => {
  suivi.a = undefined;
  relancer.mockResolvedValueOnce("commencee").mockResolvedValueOnce("introuvable");
  await montrer(["a", "b", "c"]);
  await cliquer();
  await passer(10_000);
  expect(page.textContent).toContain("1 document sur 3 est prêt.");
  expect(page.querySelector("[role=alert]")).toBeNull();
  relancer.mockResolvedValue("session_expiree");
  await cliquer();
  expect(demanderConnexion).toHaveBeenCalled();
});

test("quitter la page arrête la suite", async () => {
  suivi.a = { statut: "en_preparation", raison: null };
  await montrer(["a", "b"]);
  await cliquer();
  await act(async () => racine.render(null));
  delete suivi.a;
  await passer(60_000);
  expect(relancer).toHaveBeenCalledTimes(1);
});

test("rien à préparer : rien ne s'affiche", async () => {
  await montrer([]);
  expect(page.textContent).toBe("");
});

test.each<[ModeRecherche, boolean, boolean]>([["sens", true, false], ["secours", false, true]])(
  "le résultat (%s) dit s'il est classé par l'IA ou s'il vient des mots exacts",
  async (mode, pertinence, message) => {
    const resultat = {
      id: "d1", titre: "Congés", auteur: "Léa", categorie: { id: "c1", nom: "RH" }, visibilite: "partage" as const,
      quand: "hier", modifie_le: null, modifiable: false, format: "texte" as const,
    };
    for (const documents of [[resultat], []]) {
      const contenu = (
        <DocumentsPartages
          liste={{ total: documents.length, total_partages: 5, documents, mode }}
          categories={[]}
          filtres={{ recherche: "vacances", categorie: null, lesMiens: false, nombre: 20 }}
          page="/bibliotheque"
        />
      );
      await act(async () => racine.render(contenu));
      expect(page.textContent!.includes("classés par pertinence")).toBe(pertinence && documents.length > 0);
      expect(page.textContent!.includes("La recherche par le sens est indisponible pour le moment.")).toBe(message);
      expect(page.querySelector("input")!.placeholder).toBe("Rechercher par le sens…");
    }
  },
);
