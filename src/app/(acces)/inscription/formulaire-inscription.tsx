"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { Champ } from "@/components/champ";
import {
  FormulaireCompte,
  type EtatFormulaire,
} from "@/components/formulaire-compte";
import { IconeCoche } from "@/components/icones";
import { lien } from "@/components/styles";
import { CONNEXION } from "@/lib/adresses";
import { REGLES_MOT_DE_PASSE } from "@/lib/comptes/mot-de-passe";
import {
  MESSAGE_EMAIL_DEJA_UTILISE,
  validerInscription,
  type ChampInscription,
} from "@/lib/comptes/validation";
import { ouvrirPage } from "@/lib/ouvrir-page";

import { inscrire } from "../actions";
import { INSCRIPTION_IMPOSSIBLE } from "../messages";

const LIBELLES: Record<ChampInscription, string> = {
  nom: "Nom",
  prenom: "Prénom",
  email: "Adresse e-mail",
  motDePasse: "Mot de passe",
};

export function FormulaireInscription() {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  const [etat, action, enCours] = useActionState(
    async (
      _precedent: EtatFormulaire<ChampInscription>,
      formulaire: FormData,
    ): Promise<EtatFormulaire<ChampInscription>> => {
      const saisie = validerInscription(formulaire);
      if (!saisie.ok) return { erreurs: saisie.erreurs };
      try {
        const reponse = await inscrire(formulaire);
        if ("destination" in reponse) return ouvrirPage(reponse.destination);
        // Refusé : le mot de passe est à retaper. En cas de panne, on garde tout.
        if (reponse.refus.erreurs) setMotDePasse("");
        return reponse.refus;
      } catch {
        return { message: INSCRIPTION_IMPOSSIBLE };
      }
    },
    {},
  );

  const erreurEmail = etat.erreurs?.email;

  return (
    <FormulaireCompte
      prefixe="inscription"
      etat={etat}
      action={action}
      enCours={enCours}
      libelles={LIBELLES}
      bouton="Créer mon compte"
      boutonEnCours="Création…"
    >
      <Champ
        id="inscription-nom"
        name="nom"
        libelle={LIBELLES.nom}
        type="text"
        autoComplete="family-name"
        autoFocus
        value={nom}
        onChange={(evenement) => setNom(evenement.target.value)}
        erreur={etat.erreurs?.nom}
      />
      <Champ
        id="inscription-prenom"
        name="prenom"
        libelle={LIBELLES.prenom}
        type="text"
        autoComplete="given-name"
        value={prenom}
        onChange={(evenement) => setPrenom(evenement.target.value)}
        erreur={etat.erreurs?.prenom}
      />
      <Champ
        id="inscription-email"
        name="email"
        libelle={LIBELLES.email}
        type="email"
        autoComplete="email"
        value={email}
        onChange={(evenement) => setEmail(evenement.target.value)}
        erreur={
          erreurEmail === MESSAGE_EMAIL_DEJA_UTILISE ? (
            <>
              {erreurEmail}{" "}
              <Link href={CONNEXION} className={lien}>
                Se connecter
              </Link>
            </>
          ) : (
            erreurEmail
          )
        }
      />
      <Champ
        id="inscription-motDePasse"
        name="motDePasse"
        libelle={LIBELLES.motDePasse}
        type="password"
        autoComplete="new-password"
        value={motDePasse}
        onChange={(evenement) => setMotDePasse(evenement.target.value)}
        erreur={etat.erreurs?.motDePasse}
        aide={<ReglesMotDePasse motDePasse={motDePasse} />}
      />
    </FormulaireCompte>
  );
}

/** Chaque règle se coche en direct, pendant la saisie. */
function ReglesMotDePasse({ motDePasse }: { motDePasse: string }) {
  return (
    <ul className="grid gap-1 sm:grid-cols-2">
      {REGLES_MOT_DE_PASSE.map(({ libelle, respectee }) => {
        const ok = respectee(motDePasse);
        return (
          <li
            key={libelle}
            className={`flex items-center gap-1.5 ${ok ? "text-success" : ""}`}
          >
            <span
              aria-hidden="true"
              className="grid size-4 shrink-0 place-items-center"
            >
              {ok ? (
                <IconeCoche className="size-4" />
              ) : (
                <span className="size-1.5 rounded-full bg-border-strong" />
              )}
            </span>
            {libelle}
            {ok && <span className="sr-only"> : c&apos;est bon</span>}
          </li>
        );
      })}
    </ul>
  );
}
