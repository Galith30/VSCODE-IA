import { spawn } from "node:child_process";
import { expect, it } from "vitest";

import { CONSIGNE } from "@/lib/ia/consigne";

// Le script de contrôle, avec un faux Google et une fausse horloge : aucun vrai appel, aucune
// vraie clé, et aucune vraie attente.
const lancer = async (redaction: string, cle = "fausse-cle-gemini") => {
  const faux = `
    let heure = 1e12; Date.now = () => heure;
    globalThis.setTimeout = (suite, duree = 0) => { heure += duree; queueMicrotask(suite); return 0; };
    let n = 0;
    globalThis.fetch = async (adresse, { body }) => {
      const demande = JSON.parse(body);
      if (/Brivelune|Orsévia/.test(body)) console.log("[personnel]");
      if (demande.requests) {
        console.log("[vecteurs]");
        return Response.json({ embeddings: demande.requests.map(() => ({ values: Array(768).fill(1) })) });
      }
      const consigne = demande.systemInstruction.parts[0].text;
      const recu = JSON.parse(demande.contents[0].parts[0].text);
      console.log("[redaction " + ++n + " a " + heure + " " + consigne.length + " " + recu.passages.length + "]");
      const rendre = (objet) => new Response("data: " + JSON.stringify({ candidates: [{ content: { parts: [{ text:
        typeof objet === "string" ? objet : JSON.stringify(objet) }] }, finishReason: "STOP" }],
        usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 10 } }) + "\\n\\n",
        { headers: { "content-type": "text/event-stream" } });
      ${redaction}
    };`;
  const enfant = spawn(
    process.execPath,
    ["--no-warnings", "--import", `data:text/javascript,${encodeURIComponent(faux)}`, "outils/controler-assistant.mts"],
    { env: { SystemRoot: process.env.SystemRoot, GEMINI_API_KEY: cle } as unknown as NodeJS.ProcessEnv },
  );
  let sortie = "";
  enfant.stdout.on("data", (d) => (sortie += d));
  enfant.stderr.on("data", (d) => (sortie += d));
  const status = await new Promise((finir) => enfant.on("close", finir));
  expect(sortie).not.toContain("fausse-cle");
  return { sortie, status };
};

it.concurrent("pose 18 questions avec la consigne de l'application, sans dépasser 15 par minute", async () => {
  const { sortie, status } = await lancer(
    `return rendre({ trouve: true, passages: [1, 99], reponse: "Réponse complète " + n });`,
  );
  expect(sortie).not.toContain("ARRÊT");
  expect(status).toBe(0);
  expect(sortie.match(/\[vecteurs\]/g)).toHaveLength(1);
  expect(sortie).not.toContain("[personnel]");
  const envois = [...sortie.matchAll(/\[redaction \d+ a (\d+) (\d+) (\d+)\]/g)].map((m) => m.slice(1).map(Number));
  expect(envois).toHaveLength(18);
  for (const [, consigne, passages] of envois) {
    expect(consigne).toBe(CONSIGNE.length);
    expect(passages).toBe(8);
  }
  envois.slice(15).forEach(([heure], i) => expect(heure - envois[i][0]).toBeGreaterThan(60_000));
  // Pour chaque question : la réponse complète, les sources, et ce qui était attendu.
  expect(sortie).toContain("Réponse complète 18");
  expect(sortie.match(/SOURCES CITÉES : 1\. Accueillir un nouveau client\n/g)?.length).toBeGreaterThan(0);
  expect(sortie).toContain("Source attendue  : 5. Procédure de facturation des clients indépendants");
  expect(sortie).toContain("QUESTION piège C");
});

it.concurrent("reconnaît une source dont le tableau raccourcit le titre", async () => {
  const { sortie } = await lancer(`const rang = recu.passages.findIndex(({ titre }) => titre.startsWith("Sécurité informatique"));
    return rendre({ trouve: true, passages: [rang + 1], reponse: "Oui." });`);
  expect(sortie).toMatch(/^6 +\| source attendue/m);
  expect(sortie).toMatch(/^5 +\| source DIFFÉRENTE/m);
});

it.concurrent("affiche l'aveu sans source quand l'IA dit non", async () => {
  const { sortie, status } = await lancer(`return rendre({ trouve: false, passages: [], reponse: "" });`);
  expect(status).toBe(0);
  expect(sortie.match(/RÉPONSE DE L'ASSISTANT :\nJe n'ai pas trouvé cette information/g)).toHaveLength(18);
  expect(sortie.match(/SOURCES CITÉES : aucune/g)).toHaveLength(18);
});

it.concurrent.each([
  ["trop de demandes", `return Response.json({ error: { code: 429, message: "détail de Google" } }, { status: 429 });`, "trop de demandes"],
  ["panne", `return Response.json({ error: { code: 500, message: "détail de Google" } }, { status: 500 });`, "statut 500"],
  ["format non suivi", `return rendre("Bonjour");`, "format non suivi"],
])("s'arrête à la première erreur : %s", async (_, redaction, texte) => {
  const { sortie, status } = await lancer(redaction);
  expect(status).toBe(1);
  expect(sortie.match(/\[redaction/g)).toHaveLength(1);
  expect(sortie).toContain("ARRÊT");
  expect(sortie).toContain(texte);
  expect(sortie).not.toContain("détail de Google");
});

const SURCHARGE = `return Response.json({ error: { code: 503, message: "détail de Google" } }, { status: 503 });`;
const heures = (sortie: string) => [...sortie.matchAll(/\[redaction \d+ a (\d+)/g)].map((m) => +m[1]);

it.concurrent("Google surchargé : réessaie la même question après 20 secondes, puis continue", async () => {
  const { sortie, status } = await lancer(
    `if (n <= 3) ${SURCHARGE}\n return rendre({ trouve: true, passages: [1], reponse: recu.question });`,
  );
  expect(status).toBe(0);
  const envois = heures(sortie);
  expect(envois).toHaveLength(21);
  for (const i of [1, 2, 3]) expect(envois[i] - envois[i - 1]).toBeGreaterThanOrEqual(20_000);
  envois.slice(15).forEach((heure, i) => expect(heure - envois[i]).toBeGreaterThan(60_000));
  expect(sortie.match(/RÉPONSE DE L'ASSISTANT/g)).toHaveLength(18);
  expect(sortie).toContain("RÉPONSE DE L'ASSISTANT :\nComment facture-t-on un client indépendant ?");
  expect(sortie).toContain("Google surchargé (503) : 3 fois.");
  expect(sortie).not.toContain("détail de Google");
});

it.concurrent.each([["avant", ""], ["après", '{"trouve":true,"passages":[1],"reponse":"Début']])(
  "un 503 annoncé dans la réponse, %s un début de texte : la même question est reposée", async (_, debut) => {
    const { sortie, status } = await lancer(
      `if (n === 9) return new Response([
         { candidates: [{ content: { parts: [{ text: ${JSON.stringify(debut)} }] } }] },
         { error: { code: 503, status: "UNAVAILABLE", message: "détail de Google" } },
       ].map((o) => "data: " + JSON.stringify(o) + "\\n\\n").join(""), { headers: { "content-type": "text/event-stream" } });
       return rendre({ trouve: true, passages: [1], reponse: recu.question });`,
    );
    expect(status).toBe(0);
    const envois = heures(sortie);
    expect(envois).toHaveLength(19);
    expect(envois[9] - envois[8]).toBeGreaterThanOrEqual(20_000);
    expect(sortie).toContain("Google surchargé (503) : 1 fois.");
    expect(sortie).not.toMatch(/Début|détail de Google/);
  });

it.concurrent("toujours surchargé : s'arrête après 3 nouveaux essais", async () => {
  const { sortie, status } = await lancer(SURCHARGE);
  expect(status).toBe(1);
  expect(heures(sortie)).toHaveLength(4);
  expect(sortie).toContain("Google surchargé (503) : 4 fois.");
  expect(sortie).toContain("ARRÊT : Google est toujours surchargé");
});

it.concurrent("une autre erreur après un 503 arrête tout de suite", async () => {
  const { sortie, status } = await lancer(
    `if (n === 1) ${SURCHARGE}\n return Response.json({ error: { code: 500 } }, { status: 500 });`,
  );
  expect(status).toBe(1);
  expect(heures(sortie)).toHaveLength(2);
  expect(sortie).toContain("Google surchargé (503) : 1 fois.");
});

it.concurrent("sans clé, ne demande rien", async () => {
  const { sortie, status } = await lancer("", "");
  expect(status).toBe(1);
  expect(sortie).toContain("GEMINI_API_KEY");
  expect(sortie).not.toMatch(/\[(vecteurs|redaction)/);
});
