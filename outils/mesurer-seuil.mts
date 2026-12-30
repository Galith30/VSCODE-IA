// Mesure le seuil de ressemblance de la recherche par le sens (story 4.4).
//
//   node --no-warnings --env-file=.env.local outils/mesurer-seuil.mts
//
// À lancer à la main. Le script appelle le VRAI Gemini, une seule fois : environ 40 demandes
// et 12 000 tokens. Il envoie seulement les 18 documents partagés et les recherches inventés
// de docs/demonstration. Il ne se connecte pas à Supabase et n'écrit aucun fichier.
// Il n'affiche jamais la clé, ni un message de Google. Il s'arrête à la première erreur,
// « trop de demandes » compris, sans réessayer.

import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

import { ApiError, GoogleGenAI } from "@google/genai";

// Les fichiers de l'application s'importent sans « .ts » : Node.js a besoin de l'ajouter.
registerHooks({
  resolve: (nom, contexte, suite) =>
    suite(/^\.{1,2}\/.*\/?[a-z-]+$/.test(nom) ? `${nom}.ts` : nom, contexte),
});
const { decouper, estimerTokens } = await import("../src/lib/ia/decouper");
const { rechercheEnvoyee, texteEnvoye } = await import("../src/lib/ia/formats");
const { DELAI_REPONSE, EMBEDDINGS, SEUIL_RESSEMBLANCE } = await import("../src/lib/ia/reglages");

const lire = (nom: string) =>
  readFileSync(new URL(`../docs/demonstration/${nom}`, import.meta.url), "utf8").replaceAll("\r", "");

function arreter(message: string): never {
  console.log(`\nARRÊT : ${message}`);
  process.exit(1);
}

// Les 18 documents partagés : ni « P1 », ni « P2 ».
const documents = [
  ...lire("documents.md").matchAll(/^### (\d+)\. (.+)\n[^]*?```text\n([^]*?)\n```/gm),
].map(([, numero, titre, texte]) => ({ numero: Number(numero), titre, passages: decouper(texte) }));

const jeux = lire("jeux-de-test.md");
const partie = (titre: string) => jeux.split(`## ${titre}`)[1]?.split("\n## ")[0] ?? "";
const recherches = [
  ...partie("Les 10 recherches de test").matchAll(/^\| \d+ \| (.+?) \| (\d+)\. /gm),
].map(([, mots, attendu]) => ({ mots, attendu: Number(attendu) }));
const horsSujet = [
  ...partie("Les 5 questions hors sujet").matchAll(/^\| \d+ \| (.+?) \| /gm),
].map(([, mots]) => ({ mots, attendu: null }));
if (documents.length !== 18 || recherches.length !== 10 || horsSujet.length !== 5) {
  arreter("les documents ou les recherches de docs/demonstration ne sont pas ceux attendus.");
}

const essais = [...recherches, ...horsSujet];
const passages = documents.flatMap(({ numero, titre, passages }) =>
  passages.map((passage) => ({ numero, envoi: texteEnvoye(titre, passage) })),
);
const envois = [...passages.map(({ envoi }) => envoi), ...essais.map(({ mots }) => rechercheEnvoyee(mots))];
const tokens = envois.reduce((total, envoi) => total + estimerTokens(envoi), 0);
if (envois.length > EMBEDDINGS.demandesParMinute || tokens > EMBEDDINGS.tokensParMinute) {
  arreter("cette mesure ne tient pas dans une minute de Google.");
}

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) arreter("la clé GEMINI_API_KEY manque. Lancez la commande avec --env-file=.env.local.");
console.log(`${envois.length} demandes, ${tokens} tokens au plus. Modèle : ${EMBEDDINGS.modele}.`);

async function demander(): Promise<number[][]> {
  try {
    const { embeddings = [] } = await new GoogleGenAI({ apiKey }).models.embedContent({
      model: EMBEDDINGS.modele,
      contents: envois.map((text) => ({ parts: [{ text }] })),
      config: {
        outputDimensionality: EMBEDDINGS.dimensions,
        abortSignal: AbortSignal.timeout(DELAI_REPONSE),
      },
    });
    return embeddings.map(({ values = [] }) => values);
  } catch (erreur) {
    const statut = erreur instanceof ApiError ? erreur.status : null;
    if (statut === 429) {
      arreter("Google répond « trop de demandes ». Attendez quelques minutes avant de relancer.");
    }
    return arreter(statut ? `Google a refusé (statut ${statut}).` : "Google n'a pas répondu.");
  }
}

const vecteurs = await demander();
if (vecteurs.length !== envois.length || vecteurs.some((v) => v.length !== EMBEDDINGS.dimensions)) {
  arreter("la réponse de Google est incomplète.");
}

const produit = (a: number[], b: number[]) => a.reduce((somme, n, i) => somme + n * b[i], 0);
/** Comme la base : 1 moins la distance « cosinus ». */
const ressemblance = (a: number[], b: number[]) =>
  produit(a, b) / Math.sqrt(produit(a, a) * produit(b, b));
const note = (n: number) => n.toFixed(3).replace(".", ",");

const mesures = essais.map((essai, rang) => {
  const recherche = vecteurs[passages.length + rang];
  const notes = new Map<number, number>();
  passages.forEach(({ numero }, i) => {
    const n = ressemblance(recherche, vecteurs[i]);
    if (n > (notes.get(numero) ?? -1)) notes.set(numero, n);
  });
  const classes = [...notes].sort(([, a], [, b]) => b - a);
  const place = classes.findIndex(([numero]) => numero === essai.attendu) + 1;
  return { ...essai, classes, place };
});

const montrer = (classes: [number, number][]) =>
  classes.slice(0, 5).map(([numero, n]) => `n° ${numero} = ${note(n)}`).join(" ; ");
console.log("\nLES 10 RECHERCHES DE TEST (les 5 documents les plus proches)");
for (const { mots, attendu, place, classes } of mesures.filter(({ attendu }) => attendu)) {
  console.log(`- ${mots}\n  attendu : n° ${attendu}, trouvé en place ${place} avec ${note(classes[place - 1][1])}`);
  console.log(`  ${montrer(classes)}`);
}
console.log("\nLES 5 RECHERCHES HORS SUJET (l'idéal : aucun document)");
for (const { mots, classes } of mesures.filter(({ attendu }) => !attendu)) {
  console.log(`- ${mots}\n  ${montrer(classes)}`);
}

console.log("\nCE QUE DONNERAIT CHAQUE SEUIL");
console.log("seuil | bon document dans les 3 premiers | documents montrés en moyenne | hors sujet sans résultat");
const toutes = mesures.flatMap(({ classes }) => classes.map(([, n]) => n));
const debut = Math.floor(Math.min(...toutes) * 50) / 50;
for (let seuil = debut; seuil <= Math.max(...toutes); seuil += 0.02) {
  const bons = mesures.filter(({ place, classes }) => place > 0 && place <= 3 && classes[place - 1][1] >= seuil);
  const montres = mesures
    .filter(({ attendu }) => attendu)
    .reduce((n, { classes }) => n + classes.filter(([, c]) => c >= seuil).length, 0);
  const vides = mesures.filter(({ attendu, classes }) => !attendu && classes[0][1] < seuil);
  console.log(`${note(seuil).slice(0, 4)}  | ${bons.length} sur 10 | ${note(montres / 10).slice(0, -2)} | ${vides.length} sur 5`);
}
console.log(`\nSeuil actuel : ${note(SEUIL_RESSEMBLANCE)}. Copiez tout ce texte dans la conversation : il ne contient aucun secret.`);
