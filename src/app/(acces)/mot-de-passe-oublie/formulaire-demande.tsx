"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { Champ } from "@/components/champ";
import { EncadreInfo } from "@/components/encadre";
import {
  FormulaireCompte,
  type EtatFormulaire,
} from "@/components/formulaire-compte";
import {
  validerDemandeLien,
  type ChampDemandeLien,
} from "@/lib/comptes/validation";

import { demanderNouveauLien } from "../actions";
import { ENVOI_IMPOSSIBLE } from "../messages";

const LIBELLES: Record<ChampDemandeLien, string> = { email: "Adresse e-mail" };

type Etat = EtatFormulaire<ChampDemandeLien>;

export function FormulaireDemande() {
  const [email, setEmail] = useState("");
  const [envoye, setEnvoye] = useState(false);
  const confirmation = useRef<HTMLDivElement>(null);

  const [etat, action, enCours] = useActionState(
    async (_precedent: Etat, formulaire: FormData): Promise<Etat> => {
      const saisie = validerDemandeLien(formulaire);
      if (!saisie.ok) return { erreurs: saisie.erreurs };
      try {
        const reponse = await demanderNouveauLien(formulaire);
        if ("refus" in reponse) return reponse.refus;
        setEnvoye(true);
        return {};
      } catch {
        return { message: ENVOI_IMPOSSIBLE };
      }
    },
    {},
  );

  // Le formulaire disparaît : le focus va sur le message, qui est alors lu.
  useEffect(() => {
    if (envoye) confirmation.current?.focus();
  }, [envoye]);

  // Next.js garde la page cachée en mémoire : au retour, on peut redemander.
  useEffect(() => () => setEnvoye(false), []);

  if (envoye) {
    return (
      <EncadreInfo ref={confirmation}>
        Si un compte existe avec cette adresse, vous allez recevoir un e-mail.
        Le lien est valable 30 minutes. Pensez à regarder dans vos courriers
        indésirables. Si rien n&apos;arrive après quelques minutes, réessayez.
      </EncadreInfo>
    );
  }

  return (
    <FormulaireCompte
      prefixe="demande"
      etat={etat}
      action={action}
      enCours={enCours}
      libelles={LIBELLES}
      bouton="Recevoir le lien"
      boutonEnCours="Envoi…"
    >
      <Champ
        id="demande-email"
        name="email"
        libelle={LIBELLES.email}
        type="email"
        autoComplete="email"
        autoFocus
        value={email}
        onValeur={setEmail}
        erreur={etat.erreurs?.email}
      />
    </FormulaireCompte>
  );
}
