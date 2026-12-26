import { describe, expect, it } from "vitest";

import { erreursVisibles, noterModification } from "@/lib/comptes/erreurs";

const refus = { erreurs: { email: "E-mail ?", motDePasse: "Mot de passe ?" } };
const vide = { etat: refus, champs: new Set<string>() };

describe("les erreurs d'un formulaire", () => {
  it("s'affichent toutes après un refus", () => {
    expect(erreursVisibles(refus, vide)).toEqual({
      message: undefined,
      champs: ["email", "motDePasse"],
    });
  });

  it("s'effacent champ par champ", () => {
    const saisie = noterModification(refus, vide, "email");
    expect(erreursVisibles(refus, saisie).champs).toEqual(["motDePasse"]);
  });

  it("s'effacent aussi pour le champ lié", () => {
    const saisie = noterModification(refus, vide, "motDePasse", { motDePasse: "email" });
    expect(erreursVisibles(refus, saisie).champs).toEqual([]);
  });

  it("reviennent au refus suivant, même identique", () => {
    const saisie = noterModification(refus, vide, "email");
    const suivant = { erreurs: { ...refus.erreurs } };
    expect(erreursVisibles(suivant, saisie).champs).toEqual(["email", "motDePasse"]);
  });

  it("le message général s'efface à la première modification", () => {
    const general = { message: "Incorrect." };
    const depart = { etat: general, champs: new Set<string>() };
    expect(erreursVisibles(general, depart).message).toBe("Incorrect.");
    const saisie = noterModification(general, depart, "email");
    expect(erreursVisibles(general, saisie).message).toBeUndefined();
  });
});
