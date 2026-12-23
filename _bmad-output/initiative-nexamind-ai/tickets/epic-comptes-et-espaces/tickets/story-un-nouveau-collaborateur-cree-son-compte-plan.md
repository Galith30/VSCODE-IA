---
title: 'Un nouveau collaborateur crée son compte'
type: feature
ticket: 1
created: '2026-12-23'
status: built
baseline_revision: '513b097563136dccd23e917bb3c9a7ac55f977c5'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick, edge-case-hunter]
review_loop_iteration: 0
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/ecrans-secondaires.html]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05, INV-13, INV-21, INV-23, OKR-6

**Problem:** Personne ne peut encore créer de compte dans l'application.

**Approach:** Un écran d'inscription, et une table des profils remplie par la base elle-même, avec le rôle collaborateur.

## Boundaries & Constraints

**Always:** INV-13, INV-21, INV-23. Les cas à vérifier sont ceux du tableau « Verification » de la [fiche](story-un-nouveau-collaborateur-cree-son-compte.md).

**Never:** lancer la migration à la place du porteur de projet ; se connecter avec un compte d'essai ; lister les comptes (1.4).

</frozen-after-approval>

## Code Map

- `src/lib/supabase/server.ts` -- connexion existante, réutilisée sans changement
- `docs/maquettes/commun.js` -- icônes reprises dans `src/components/icones.tsx`

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0001_profils.sql` -- table, RLS, droits, création automatique du profil
- [x] `supabase/verifications/0001_profils.sql` -- 18 contrôles, puis annulation complète
- [x] `src/lib/comptes/` -- validation (Zod), prénom, initiales, rôle
- [x] `src/lib/donnees/` -- seul chemin vers Supabase, codes d'erreur stables
- [x] `src/app/(acces)/inscription/` -- écran et formulaire
- [x] `src/app/(application)/page.tsx` -- accueil provisoire
- [x] `tests/validation.test.ts`, `tests/session.test.ts` -- règles sans connexion

**Acceptance Criteria:** ceux de la fiche. Les essais à l'écran avec le vrai Supabase reviennent au porteur de projet.

## Implementation Notes

- La date d'inscription n'est pas dans `profils` : tout utilisateur connecté lit cette table, et la date est réservée à l'administrateur (E01-REQ-19).
- `@types/node` passe de 20 à 24, version de Node utilisée ici : Vitest 5 l'exige.
- Textes ajoutés, validés le 23 décembre : « Votre compte est prêt. » ; « Le nom doit contenir 100 caractères au maximum. » ; « Le mot de passe est trop long : 72 caractères au maximum. » (limite de Supabase).
- Après l'inscription, `ouvrirPage` recharge la page entière : sinon Next.js garde l'ancien écran, mot de passe compris, caché dans la page.
- Revue BMAD par deux relecteurs indépendants, le 23 décembre : voir « Review Triage Log ».
- Essais à l'écran faits sur la version construite, avec un faux Supabase local. À refaire avec le vrai projet.
- Changements demandés par le porteur de projet le 23 décembre, après ses essais : champs « Nom » et « Prénom », règles du mot de passe (`src/lib/comptes/mot-de-passe.ts`), fenêtre des cookies (`src/components/cookies.tsx`). Ces ajouts sont postérieurs à la revue.
- Le prénom saisi est gardé dans les données du compte Supabase, sans nouvelle migration. La table `profils` garde le nom complet.

## Review Triage Log

Revue du 23 décembre, commune aux stories 1.1 à 1.3, par deux relecteurs indépendants. Chaque remarque est inscrite dans la story qu'elle concerne.

| Relecteur | Remarque | Verdict | Suite et preuve |
|---|---|---|---|
| edge-case-hunter | Comptes créés avant la migration, sans profil | false | Lecture de la base le 23 décembre, après la migration : 0 compte, donc aucun compte sans profil. |
| edge-case-hunter | Trop d'essais d'inscription : l'écran parle du réseau | medium | Reporté : demande un nouveau texte, à valider. |
| edge-case-hunter | `weak_password` pour une autre raison que la longueur | low | Rejeté : seul le réglage « 8 caractères » est actif dans Supabase. |
| les deux | « 72 caractères » alors que la limite est en octets | medium | Reporté : le texte est validé ; changement proposé au porteur de projet. |
| edge-case-hunter | Nom fait de caractères invisibles | low | Rejeté : très improbable, et ne trompe que son auteur. |
| quick | Les actions renvoient des phrases, pas des codes | false | Les codes stables sont rendus par `src/lib/donnees/`, puis traduits par l'action, qui choisit le texte affiché. |
| quick | Couleur des éléments désactivés différente de DESIGN.md | false | Ces états servent seulement pendant l'envoi : « Envoi… » et la saisie restent à lire, et DESIGN.md interdit `text-disabled` pour un texte à lire. |

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
