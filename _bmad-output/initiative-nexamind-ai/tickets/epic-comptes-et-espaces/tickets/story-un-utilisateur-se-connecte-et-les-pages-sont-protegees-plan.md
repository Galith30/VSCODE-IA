---
title: 'Un utilisateur se connecte et les pages sont protégées'
type: feature
ticket: 2
created: '2026-12-23'
status: built
baseline_revision: '513b097563136dccd23e917bb3c9a7ac55f977c5'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick, edge-case-hunter]
review_loop_iteration: 0
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/ecrans-secondaires.html]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-06, E01-REQ-07, E01-REQ-08, E01-REQ-09, E01-REQ-10, E01-REQ-11, E01-REQ-12, INV-1

**Problem:** On ne peut pas se reconnecter, et rien ne protège les pages.

**Approach:** Un écran de connexion, un portier qui oriente les visiteurs, et une vérification de la session auprès de Supabase dans chaque page.

## Boundaries & Constraints

**Always:** INV-1. Les cas à vérifier sont ceux du tableau « Verification » de la [fiche](story-un-utilisateur-se-connecte-et-les-pages-sont-protegees.md).

**Never:** changer la base ou les réglages Supabase ; afficher « Mot de passe oublié ? » (1.8) ; parler de l'IA.

</frozen-after-approval>

## Code Map

- `src/proxy.ts` -- portier existant, inchangé ; il appelle `src/lib/supabase/proxy.ts`

## Tasks & Acceptance

**Execution:**
- [x] `src/lib/adresses.ts` -- adresse de retour interne seulement
- [x] `src/lib/supabase/proxy.ts` -- redirections du portier
- [x] `src/lib/supabase/session.ts` -- distinguer une panne d'une session fermée
- [x] `src/lib/donnees/session.ts` -- `exigerProfil`, à appeler dans chaque page et action
- [x] `src/app/(acces)/connexion/` -- écran et formulaire
- [x] `src/app/(application)/error.tsx` -- panne et « Réessayer »
- [x] `tests/adresses.test.ts`, `tests/session.test.ts` -- règles sans connexion

**Acceptance Criteria:** ceux de la fiche.

## Implementation Notes

- Le portier vérifie le jeton (`getClaims`). La page interroge Supabase (`getUser`), seule façon de voir une session fermée.
- Sur `/connexion` et `/inscription`, le portier interroge aussi Supabase, sinon une session fermée ferait tourner en rond entre l'accueil et la connexion.
- `lireProfil` commence par `await connection()` : la bibliothèque Supabase lit l'heure, ce que Next.js interdit pendant la construction.
- Revue BMAD par deux relecteurs indépendants, le 23 décembre : voir « Review Triage Log ».
- Essais à l'écran faits sur la version construite, avec un faux Supabase local. À refaire avec le vrai projet.
- Une demande en arrière-plan (`sec-fetch-dest: empty`) n'efface jamais les cookies d'une session fermée : sinon, un préchargement de Next.js faisait parfois disparaître le message « Votre session a expiré ». Trouvé en essais répétés, après la revue ; couvert par `tests/portier.test.ts`.

## Review Triage Log

Revue du 23 décembre, commune aux stories 1.1 à 1.3, par deux relecteurs indépendants. Chaque remarque est inscrite dans la story qu'elle concerne.

| Relecteur | Remarque | Verdict | Suite et preuve |
|---|---|---|---|
| quick | Supabase trop sollicité (429) pendant le renouvellement : l'utilisateur est déconnecté | medium | Corrigé dans `src/lib/supabase/proxy.ts` ; `tests/portier.test.ts` échoue sans la correction. |
| quick | Jeton périmé et Supabase injoignable : environ 50 s avant l'écran d'erreur | medium | Reporté : la bibliothèque réessaie pendant 25 s, deux fois. Cas rare. |
| les deux | Adresses en `.png`, `.svg`… non vues par le portier | low | Rejeté : la page reste protégée par `exigerProfil` ; seule l'adresse de retour est perdue. |
| edge-case-hunter | Trop d'essais de connexion : l'écran parle du réseau | medium | Reporté : demande un nouveau texte, à valider. |
| edge-case-hunter | Clé Supabase mal réglée prise pour une session expirée | low | Rejeté : une clé fausse empêche toute connexion, le défaut se voit aussitôt. |
| edge-case-hunter | Cookies de session lisibles par un script de la page | maybe-false | Reporté : aucun script étranger connu. À trancher avec l'envoi des fichiers depuis le navigateur (AD-6), qui peut en avoir besoin. |

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
