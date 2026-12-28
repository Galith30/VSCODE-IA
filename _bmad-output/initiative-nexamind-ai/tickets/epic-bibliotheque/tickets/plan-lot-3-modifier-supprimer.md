---
title: 'Bibliothèque : modifier et supprimer ses documents partagés'
type: feature
ticket: ''
created: '2026-12-27'
status: built
baseline_revision: '124b354911e16c7a974456927f8bca6b92f72eaf'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E02-REQ-18 à E02-REQ-24, INV-10, INV-11, INV-21, INV-32

**Problem:** Un document ajouté ne peut être ni corrigé ni retiré, et le formulaire se quitte sans prévenir.

**Approach:** Une migration donne à l'auteur, et à lui seul, le droit de modifier, de supprimer et d'effacer ses fichiers. Le formulaire d'ajout sert aussi à modifier. Le porteur de projet a demandé 2.6 et 2.7 ensemble, sans attendre la validation des fiches.

## Boundaries & Constraints

**Always:** INV-21, la base refuse même sans passer par l'écran. Le document d'abord, son fichier ensuite (AD-7). Le porteur de projet lance lui-même le SQL. Les cas à vérifier sont les tableaux des fiches 7 et 8.

**Never:** IA, vectorisation ; clé `service_role` ; lire `.env.local` ; exécuter une migration ; droits de l'administrateur et « Modifié par » (2.11) ; document personnel (2.8, 2.9).

</frozen-after-approval>

## Code Map

- `src/app/(application)/documents/nouveau/formulaire-document.tsx` -- formulaire à partager ; déplacé dans `documents/`
- `src/lib/donnees/documents.ts` -- seul accès à la base et au stockage
- `src/app/api/documents/route.ts` -- contrôle de l'origine, de la saisie et du fichier, à réutiliser
- `src/components/fenetre.tsx` -- fenêtre, clavier et Échap déjà gérés
- `src/lib/ouvrir-page.ts` -- départs forcés : la garde de saisie doit s'y effacer
- `supabase/verifications/0006_documents.sql`, `0007_fichiers.sql` -- attendent aujourd'hui « aucune modification » ; à adapter

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0008_modifier_supprimer.sql` -- droits, règles, version, « modifiable »
- [x] `supabase/verifications/0008_modifier_supprimer.sql` -- B contre A ; 0006 et 0007 adaptées
- [x] `src/lib/donnees/documents.ts`, `src/app/api/documents/` -- modifier, supprimer, effacer un fichier
- [x] `src/app/(application)/documents/` -- formulaire commun, page « Modifier »
- [x] `src/components/` -- boutons, fenêtre de confirmation, garde de saisie
- [x] `tests/` -- routes, formulaire, garde, boutons

**Acceptance Criteria:** ceux des fiches 7 et 8.

## Implementation Notes

- Le formulaire modifié reste caché en mémoire (Next.js) : ses identifiants contiennent celui du document.
- « Document supprimé. » est annoncé quand la fenêtre a disparu, sinon il passe derrière elle.
- Contrôles finaux : 307 tests sur 307, construction et lint sans erreur, 203 essais Edge sur 203, sept scripts SQL « OK ».

## Plan Change Log

## Review Triage Log

| # | Point | Verdict | Suite |
|---|---|---|---|
| 1 | Un fichier dont l'effacement échoue reste stocké, sans nettoyage | `medium` — vrai, mais illisible par tous ; ARCHITECTURE.md reporte déjà ce nettoyage | defer, `deferred-work.md` |
| 2 | « Quitter » pendant un envoi annonce une perte, alors que le document est enregistré | `medium` — vrai : la demande n'est pas annulée | patch : pas de question pendant l'envoi, avec un test |
| 3 | `VERIFICATIONS` pas encore rempli dans le suivi | `low` — vrai, rédaction en cours | patch |
| 4 | AD-5 gardait « supprimer un fichier » parmi les usages de la clé secrète | `medium` — vrai : un lot suivant pourrait la réintroduire | patch |
| 5 | Aucun test automatique de la page « Modifier » et des boutons pour un collègue | `medium` — vrai, vérifié dans Edge seulement | patch : 2 tests |

Accès au document ou au fichier d'une autre personne : aucun moyen trouvé.

## Design Notes

- **Effacer un fichier :** `remove()` exige de voir le fichier et d'avoir le droit de le supprimer. Or un fichier sans document n'est visible par personne. La règle de lecture ajoutée ne vaut donc que pendant l'opération `storage.object.delete_many`, dans le dossier de l'auteur, et si aucun document n'utilise le fichier.
- **`fichier_a_effacer` ignore la RLS exprès :** sinon, un document personnel verrouillé (2.8) serait invisible, et son fichier semblerait abandonné.
- **Version :** ARCHITECTURE.md la demande dès la 2.6. La base l'augmente quand le texte ou le fichier change. Aucun écran ne la montre.
- **Flèche Retour :** l'API Navigation du navigateur annule le retour avant qu'il ait lieu, sans fausse page dans l'historique. Un second Retour immédiat passe : c'est une règle du navigateur.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
- scripts de `supabase/verifications/` sur une base locale -- expected: « OK » partout
- essais à l'écran dans Edge, faux Supabase local -- expected: tous réussis
