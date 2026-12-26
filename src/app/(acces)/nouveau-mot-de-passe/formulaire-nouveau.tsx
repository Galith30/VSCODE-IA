"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";

import { Champ } from "@/components/champ";
import { EncadreErreur, EncadreInfo } from "@/components/encadre";
import {
  FormulaireCompte,
  type EtatFormulaire,
} from "@/components/formulaire-compte";
import { ReglesMotDePasse } from "@/components/regles-mot-de-passe";
import { boutonPrincipal } from "@/components/styles";
import { MOT_DE_PASSE_OUBLIE } from "@/lib/adresses";
import {
  validerNouveauMotDePasse,
  type ChampNouveauMotDePasse,
} from "@/lib/comptes/validation";
import { ouvrirPage } from "@/lib/ouvrir-page";

import { enregistrerMotDePasse } from "../actions";
import { CHANGEMENT_IMPOSSIBLE } from "../messages";

const LIBELLES: Record<ChampNouveauMotDePasse, string> = {
  motDePasse: "Nouveau mot de passe",
  confirmation: "Confirmez le mot de passe",
};

const LIEN_PERDU = {
  refuse: "Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.",
  interrompu:
    "Le changement n'a pas pu se terminer, et ce lien a déjà servi. Demandez-en un nouveau.",
};

type Etat = EtatFormulaire<ChampNouveauMotDePasse> & {
  lienPerdu?: keyof typeof LIEN_PERDU;
};

/** `jeton` vaut `null` si l'adresse ne contient pas de lien possible. */
export function FormulaireNouveau({ jeton }: { jeton: string | null }) {
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  /** Le lien a servi, mais le mot de passe était le même : cette page peut réessayer. */
  const [reprise, setReprise] = useState("");
  const alerte = useRef<HTMLDivElement>(null);

  const [etat, action, enCours] = useActionState(
    async (_precedent: Etat, formulaire: FormData): Promise<Etat> => {
      const saisie = validerNouveauMotDePasse(formulaire);
      if (!saisie.ok) return { erreurs: saisie.erreurs };
      try {
        const reponse = await enregistrerMotDePasse(formulaire);
        if ("destination" in reponse) return ouvrirPage(reponse.destination);
        if ("lienPerdu" in reponse) return reponse;
        if ("reprise" in reponse) {
          setReprise(reponse.reprise);
          setMotDePasse("");
          setConfirmation("");
        }
        return reponse.refus;
      } catch {
        return { message: CHANGEMENT_IMPOSSIBLE };
      }
    },
    jeton ? {} : { lienPerdu: "refuse" },
  );

  useEffect(() => {
    if (etat.lienPerdu) alerte.current?.focus();
  }, [etat]);

  // Next.js garde la page cachée en mémoire : on n'y laisse aucun mot de passe.
  useEffect(
    () => () => {
      setMotDePasse("");
      setConfirmation("");
    },
    [],
  );

  if (!jeton || etat.lienPerdu) {
    return (
      <div className="grid gap-4">
        <EncadreErreur ref={alerte}>
          {LIEN_PERDU[etat.lienPerdu ?? "refuse"]}
        </EncadreErreur>
        <Link href={MOT_DE_PASSE_OUBLIE} className={`${boutonPrincipal} w-full`}>
          Recevoir un nouveau lien
        </Link>
      </div>
    );
  }

  return (
    <>
      <EncadreInfo>Votre code d&apos;espace personnel ne change pas.</EncadreInfo>
      <FormulaireCompte
        prefixe="nouveau"
        etat={etat}
        action={action}
        enCours={enCours}
        libelles={LIBELLES}
        bouton="Enregistrer"
        boutonEnCours="Enregistrement…"
        lies={{ motDePasse: "confirmation" }}
      >
        <input type="hidden" name="jeton" value={jeton} />
        <input type="hidden" name="reprise" value={reprise} />
        <Champ
          id="nouveau-motDePasse"
          name="motDePasse"
          libelle={LIBELLES.motDePasse}
          type="password"
          autoComplete="new-password"
          autoFocus
          value={motDePasse}
          onValeur={setMotDePasse}
          erreur={etat.erreurs?.motDePasse}
          aide={<ReglesMotDePasse motDePasse={motDePasse} />}
        />
        <Champ
          id="nouveau-confirmation"
          name="confirmation"
          libelle={LIBELLES.confirmation}
          type="password"
          autoComplete="new-password"
          value={confirmation}
          onValeur={setConfirmation}
          erreur={etat.erreurs?.confirmation}
        />
      </FormulaireCompte>
    </>
  );
}
