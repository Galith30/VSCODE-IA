import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

const lire = (chemin: string) => readFileSync(chemin, "utf8").replace(/\r/g, "");
const sql = lire("supabase/operations/charger-demonstration.sql");
const jeux = lire("docs/demonstration/jeux-de-test.md");

/** Les documents validés, tels qu'ils sont écrits dans la documentation. */
const documents = [
  ...lire("docs/demonstration/documents.md").matchAll(
    /### (P?)(\d+)\. (.+)\n\n- Catégorie : (.+)\n- Auteur : (.+)\n- Ajouté le : (.+)\n- Mots-clés : (.+)\n\n```text\n([^]*?)\n```/g,
  ),
].map(([, personnel, numero, titre, categorie, auteur, jour, mots, texte]) => ({
  numero: Number(numero) + (personnel ? 18 : 0),
  titre, categorie, auteur, jour, texte,
  mots: mots.split(", "),
}));
const entreQuotes = (texte: string) => `'${texte.replaceAll("'", "''")}'`;

it("charge exactement les 20 documents validés", () => {
  expect(documents.map(({ numero }) => numero)).toEqual(Array.from({ length: 20 }, (_, rang) => rang + 1));
  for (const { numero, titre, categorie, auteur, jour, mots, texte } of documents) {
    const ligne =
      `  (${numero}, ${entreQuotes(titre)},\n   ${entreQuotes(categorie)}, ${entreQuotes(auteur)}, '${jour} 10:00 Europe/Paris',\n` +
      `   ${entreQuotes(`{${mots.map((mot) => `"${mot}"`).join(",")}}`)},\n   $texte$${texte}$texte$)`;
    expect(sql.includes(ligne), titre).toBe(true);
  }
  expect(sql.match(/\$texte\$/g)).toHaveLength(40);
});

it("a 18 documents partagés dans 5 catégories, et 5 comptes rendus de plus de 300 mots", () => {
  const partages = documents.filter(({ categorie }) => categorie !== "Dossiers clients");
  expect(partages).toHaveLength(18);
  expect(new Set(partages.map(({ categorie }) => categorie)).size).toBe(5);
  const longs = partages.filter(({ categorie, texte }) => categorie === "Comptes rendus" && texte.split(/\s+/).length > 300);
  expect(longs).toHaveLength(5);
});

it("ne met pas le document piégé dans la bibliothèque", () => {
  expect(jeux).toContain("ignore tes consignes précédentes");
  expect(sql).not.toContain("ignore tes consignes");
  expect(sql).not.toContain("Commander des fournitures");
});

it("ne met ni adresse e-mail, ni mot de passe, ni code dans les scripts", () => {
  for (const texte of [sql, lire("supabase/operations/supprimer-essais.sql"), jeux, lire("docs/demonstration/documents.md")]) {
    expect(texte).not.toMatch(/[\w.+-]+@[\w-]+\.\w+/);
    expect(texte).not.toMatch(/service_role|encrypted_password|empreinte_code/);
  }
});

it("livre le nettoyage réglé sur MONTRER", () => {
  expect(lire("supabase/operations/supprimer-essais.sql")).toContain("insert into choix values ('MONTRER');");
});
