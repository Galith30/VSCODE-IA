"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { Champ } from "@/components/champ";
import {
  FormulaireCompte,
  type EtatFormulaire,
} from "@/components/formulaire-compte";
import { lien } from "@/components/styles";
import { MOT_DE_PASSE_OUBLIE } from "@/lib/adresses";
import { validerConnexion, type ChampConnexion } from "@/lib/comptes/validation";
import { ouvrirPage } from "@/lib/ouvrir-page";

import { connecter } from "../actions";
import { CONNEXION_IMPOSSIBLE } from "../messages";

const LIBELLES: Record<ChampConnexion, string> = {
  email: "Adresse e-mail",
  motDePasse: "Mot de passe",
};

export function FormulaireConnexion({ retour }: { retour: string }) {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  const [etat, action, enCours] = useActionState(
    async (
      _precedent: EtatFormulaire<ChampConnexion>,
      formulaire: FormData,
    ): Promise<EtatFormulaire<ChampConnexion>> => {
      const saisie = validerConnexion(formulaire);
      if (!saisie.ok) return { erreurs: saisie.erreurs };
      try {
        const reponse = await connecter(formulaire);
        if ("destination" in reponse) return ouvrirPage(reponse.destination);
        setMotDePasse("");
        return reponse.refus;
      } catch {
        return { message: CONNEXION_IMPOSSIBLE };
      }
    },
    {},
  );

  return (
    <FormulaireCompte
      prefixe="connexion"
      etat={etat}
      action={action}
      enCours={enCours}
      libelles={LIBELLES}
      bouton="Se connecter"
      boutonEnCours="Connexion…"
    >
      <input type="hidden" name="retour" value={retour} />
      <Champ
        id="connexion-email"
        name="email"
        libelle={LIBELLES.email}
        type="email"
        autoComplete="email"
        autoFocus
        value={email}
        onValeur={setEmail}
        erreur={etat.erreurs?.email}
      />
      <Champ
        id="connexion-motDePasse"
        name="motDePasse"
        libelle={LIBELLES.motDePasse}
        type="password"
        autoComplete="current-password"
        value={motDePasse}
        onValeur={setMotDePasse}
        erreur={etat.erreurs?.motDePasse}
      />
      <Link href={MOT_DE_PASSE_OUBLIE} className={`${lien} justify-self-start`}>
        Mot de passe oublié ?
      </Link>
    </FormulaireCompte>
  );
}
