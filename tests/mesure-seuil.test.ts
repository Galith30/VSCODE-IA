import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

// Le script de mesure, avec un faux Google : aucun vrai appel, et aucune vraie clé.
const lancer = (reponse: string, cle = "fausse-cle-gemini") => {
  const faux = `let n = 0; globalThis.fetch = async (_, { body }) => {
    console.log("[appel " + ++n + "]"); const { requests } = JSON.parse(body);
    console.log("[personnel " + /Brivelune|Orsévia/.test(body) + "]"); ${reponse} };`;
  const { stdout, stderr, status } = spawnSync(
    process.execPath,
    ["--no-warnings", "--import", `data:text/javascript,${encodeURIComponent(faux)}`, "outils/mesurer-seuil.mts"],
    { encoding: "utf8", env: { SystemRoot: process.env.SystemRoot, GEMINI_API_KEY: cle } as unknown as NodeJS.ProcessEnv },
  );
  expect(stdout + stderr).not.toContain("fausse-cle");
  return { sortie: stdout + stderr, status };
};

it("fait une seule demande, sans dossier personnel, et donne un tableau par seuil", () => {
  const { sortie, status } = lancer(
    "return Response.json({ embeddings: requests.map((_, i) => ({ values: Array.from({ length: 768 }, (_, j) => 1 + (i * j) % 7) })) });",
  );
  expect(status).toBe(0);
  expect(sortie.match(/\[appel/g)).toHaveLength(1);
  expect(sortie).toContain("[personnel false]");
  expect(sortie).toContain("facturer un freelance");
  expect(sortie).toMatch(/0,\d\d {2}\| \d+ sur 10/);
});

it.each([[429, "trop de demandes"], [500, "statut 500"]])(
  "s'arrête à la première erreur (%i), sans réessayer ni montrer le message de Google",
  (code, texte) => {
    const { sortie, status } = lancer(
      `return Response.json({ error: { code: ${code}, message: "détail de Google" } }, { status: ${code} });`,
    );
    expect(status).toBe(1);
    expect(sortie.match(/\[appel/g)).toHaveLength(1);
    expect(sortie).toContain("ARRÊT");
    expect(sortie).toContain(texte);
    expect(sortie).not.toContain("détail de Google");
  },
);

it("sans clé, ne demande rien", () => {
  const { sortie, status } = lancer("", "");
  expect(status).toBe(1);
  expect(sortie).toContain("GEMINI_API_KEY");
  expect(sortie).not.toContain("[appel");
});
