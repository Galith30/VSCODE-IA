/** La réponse du serveur ou du navigateur à l'envoi d'un formulaire. */
export type EtatFormulaire<Champ extends string> = {
  /** Erreur qui concerne tout le formulaire. */
  message?: string;
  /** Erreurs sous les champs. */
  erreurs?: Partial<Record<Champ, string>>;
};

/** Les champs modifiés depuis le refus `etat`. */
export type Saisie<Champ extends string> = {
  etat: EtatFormulaire<Champ>;
  champs: ReadonlySet<string>;
};

const AUCUN: ReadonlySet<string> = new Set();

/** Un nouveau refus remet tout à zéro : ses erreurs sont toutes montrées. */
export function champsModifies<Champ extends string>(
  etat: EtatFormulaire<Champ>,
  saisie: Saisie<Champ>,
): ReadonlySet<string> {
  return saisie.etat === etat ? saisie.champs : AUCUN;
}

/** `lies` : modifier le premier champ efface aussi l'erreur du second. */
export function noterModification<Champ extends string>(
  etat: EtatFormulaire<Champ>,
  saisie: Saisie<Champ>,
  champ: Champ,
  lies: Partial<Record<Champ, Champ>> = {},
): Saisie<Champ> {
  const champs = new Set(champsModifies(etat, saisie)).add(champ);
  const lie = lies[champ];
  if (lie) champs.add(lie);
  return { etat, champs };
}

/** Une erreur s'efface dès que son champ change, jusqu'au prochain refus. */
export function erreursVisibles<Champ extends string>(
  etat: EtatFormulaire<Champ>,
  saisie: Saisie<Champ>,
) {
  const modifies = champsModifies(etat, saisie);
  const champs = Object.keys(etat.erreurs ?? {}) as Champ[];
  return {
    message: modifies.size === 0 ? etat.message : undefined,
    champs: champs.filter(
      (champ) => etat.erreurs?.[champ] && !modifies.has(champ),
    ),
  };
}
