import { describe, expect, it } from "vitest";

import { validerConnexion, validerInscription } from "@/lib/comptes/validation";

function formulaire(champs: Record<string, string>) {
  const donnees = new FormData();
  Object.entries(champs).forEach(([nom, valeur]) => donnees.set(nom, valeur));
  return donnees;
}

// Fabriqué pour ces tests, jamais utilisé par un compte.
const CONFORME = "Aa1!" + "x".repeat(4);

const inscription = {
  nom: "Benali",
  prenom: "Karim",
  email: "karim@exemple.fr",
  motDePasse: CONFORME,
};

function erreurs(champs: Partial<typeof inscription>) {
  const resultat = validerInscription(formulaire({ ...inscription, ...champs }));
  return resultat.ok ? {} : resultat.erreurs;
}

describe("validerInscription", () => {
  it("nettoie le nom, le prénom et l'e-mail", () => {
    const resultat = validerInscription(
      formulaire({
        ...inscription,
        nom: "  Benali ",
        prenom: " Karim  Ali ",
        email: " karim@exemple.fr ",
      }),
    );
    expect(resultat).toEqual({
      ok: true,
      donnees: { ...inscription, prenom: "Karim Ali" },
    });
  });

  it("ne garde jamais un rôle envoyé par le navigateur", () => {
    const resultat = validerInscription(
      formulaire({ ...inscription, role: "administrateur" }),
    );
    expect(resultat).toEqual({ ok: true, donnees: inscription });
  });

  it("signale chaque champ fautif, une seule erreur par champ", () => {
    expect(validerInscription(formulaire({ nom: "   ", email: "karim@" }))).toEqual({
      ok: false,
      erreurs: {
        nom: "Indiquez votre nom.",
        prenom: "Indiquez votre prénom.",
        email: "Cette adresse e-mail n'est pas valide.",
        motDePasse: "Le mot de passe doit contenir au moins 8 caractères.",
      },
    });
  });

  it("limite le nom et le prénom, qui doivent tenir ensemble dans la base", () => {
    expect(erreurs({ nom: "a".repeat(46), prenom: "a".repeat(45) })).toEqual({
      nom: "Le nom doit contenir 45 caractères au maximum.",
    });
  });
});

describe("mot de passe à l'inscription", () => {
  it.each([
    ["Aa1!xxx", "au moins 8 caractères"],
    ["Aa1!" + "x".repeat(61), "64 caractères au maximum"],
    ["aa1!xxxx", "Il manque au mot de passe : une majuscule."],
    ["AA1!XXXX", "Il manque au mot de passe : une minuscule."],
    ["Aaa!xxxx", "Il manque au mot de passe : un chiffre."],
    ["Aa11xxxx", "Il manque au mot de passe : un signe comme ! ? @ #."],
    ["Aa1 xxxx", "Il manque au mot de passe : un signe comme ! ? @ #."],
    ["xxxxxxxx", "une majuscule, un chiffre, un signe"],
    ["Aa1!éxxx", "caractère refusé"],
    ["Aa1!-xxx", "caractère refusé"],
    ["Aa1!–xxx", "caractère refusé"],
    ["Aa1!€xxx", "caractère refusé"],
  ])("refuse %s", (motDePasse, message) => {
    expect(erreurs({ motDePasse }).motDePasse).toContain(message);
  });

  it("accepte de 8 à 64 caractères, et chaque signe du clavier sauf le trait d'union", () => {
    expect(erreurs({ motDePasse: CONFORME + "x".repeat(56) })).toEqual({});
    for (const signe of "!\"#$%&'()*+,./:;<=>?@[\\]^_`{|}~") {
      expect(erreurs({ motDePasse: `Aa1xxxx${signe}` })).toEqual({});
    }
  });
});

describe("validerConnexion", () => {
  it("accepte un mot de passe court : c'est Supabase qui le compare", () => {
    const saisie = { email: "karim@exemple.fr", motDePasse: "abc" };
    expect(validerConnexion(formulaire(saisie))).toEqual({
      ok: true,
      donnees: saisie,
    });
  });

  it("distingue une adresse vide d'une adresse mal écrite", () => {
    expect(validerConnexion(formulaire({ email: " ", motDePasse: "abc" }))).toEqual({
      ok: false,
      erreurs: { email: "Saisissez votre adresse e-mail." },
    });
  });

  it("refuse un e-mail mal écrit et un mot de passe vide", () => {
    expect(validerConnexion(formulaire({ email: "karim" }))).toEqual({
      ok: false,
      erreurs: {
        email: "Cette adresse e-mail n'est pas valide.",
        motDePasse: "Saisissez votre mot de passe.",
      },
    });
  });
});
