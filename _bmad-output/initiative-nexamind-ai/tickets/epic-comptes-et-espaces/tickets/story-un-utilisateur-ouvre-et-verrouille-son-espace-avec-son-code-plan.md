---
title: "Un utilisateur ouvre et verrouille son espace avec son code"
type: feature
ticket: 6
created: '2026-12-24'
status: built
baseline_revision: 'e79a4e16fb138012e00aba1e9b8ea9a712458967'
route: full
route_source: auto
risk: high
review: none
review_source: auto
lenses_ran: []
review_loop_iteration: 0
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-27, E01-REQ-28, E01-REQ-29, E01-REQ-30, E01-REQ-31, E01-REQ-32, E01-REQ-33, E01-REQ-34, E01-REQ-35, INV-5, INV-6, INV-8, INV-9, INV-24, INV-25, OKR-4

**Problem:** Un espace créé doit rester masqué tant que son propriétaire n'a pas saisi son code.

**Approach:** La base compte les essais en une seule opération et note l'ouverture pour la session. Un état commun relie le coffre, la page et les fenêtres.

## Boundaries & Constraints

**Always:** INV-5, INV-6, INV-8, INV-9, INV-24, INV-25. Les cas à vérifier sont ceux du tableau « Verification » de la [fiche](story-un-utilisateur-ouvre-et-verrouille-son-espace-avec-son-code.md).

**Never:** changer un code ; archiver (1.9) ; compter une panne comme un essai ; donner un titre ou un nombre quand l'espace est verrouillé.

</frozen-after-approval>

## Tasks & Acceptance

**Execution:**
- [x] `src/components/espace/contexte-espace.tsx` -- état commun, onglets reliés
- [x] `src/components/espace/coffre.tsx`, `src/components/cadre-application.tsx` -- coffre du menu, état dans la barre du téléphone
- [x] `src/components/espace/fenetre-code.tsx`, `fenetres-espace.tsx`, `src/components/fenetre.tsx` -- saisie du code, blocage, code oublié
- [x] `src/components/bouton-deconnexion.tsx` -- prévenir les autres onglets

**Acceptance Criteria:** ceux de la fiche.

## Implementation Notes

- « Verrouiller » masque l'espace avant la réponse du serveur. Si le serveur ne répond pas, l'écran le dit et montre à nouveau l'espace ouvert, car il l'est encore.
- Après une déconnexion, les autres onglets du même navigateur retournent aussi à la connexion.
- Essais à l'écran sur la version construite, avec un faux Supabase local et des comptes inventés : 31 essais réussis sur 31, communs aux tâches 5 à 7.
- Essais du porteur de projet avec le vrai projet Supabase, le 24 décembre : tous réussis. Story validée.

## Review Triage Log

Revue du 24 décembre, commune aux stories 1.4 à 1.7, par quatre relecteurs indépendants : voir « Code Review ».

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur

## Code Review

### 2026-12-24

Relecture du commit `cd17840` (stories 1.4 à 1.7) par quatre relecteurs indépendants : blind-hunter, edge-case-hunter, verification-gap, intent-alignment. Chaque remarque a été vérifiée en lisant le code ; aucun défaut n'a été reproduit à l'écran.

**2 `decision-needed`, 18 `patch`, 0 `defer`, 18 rejetées.**

- [x] [Review][Decision] (high) L'utilisateur peut croire qu'un second code est le bon — si la réponse à « Créer mon espace » se perd et qu'il recommence avec un autre code, la base garde le premier mais l'écran ouvre l'espace. Même défaut, plus visible, si l'espace a été créé sur un autre appareil. Le code étant définitif, l'espace est perdu. [supabase/migrations/0003_espaces_personnels.sql:152] Options : (A) la base répond « existe déjà » et l'écran explique que le premier code reste valable : migration 0004 et nouveau texte ; (B) le serveur lit l'état avant de créer : sans SQL, mais deux demandes simultanées passent encore. Recommended: A — seule la base peut le dire sans erreur. **Décidé : A**, le 24 décembre. Migration 0004.
- [x] [Review][Decision] (medium) « Cet échec ne compte pas comme un essai raté » peut être faux — si la base a compté l'essai et que sa réponse se perd. [src/components/espace/fenetre-code.tsx:116] Options : (A) remplacer par une phrase exacte, « Vérifiez votre connexion. Votre essai a peut-être été compté. » ; (B) garder le texte. Recommended: A — ne rien promettre de faux ; la règle d'EXPERIENCE.md est à préciser aussi. **Décidé : A**, le 24 décembre.
- [x] [Review][Patch] (medium) À zéro, l'écran ne redemande pas l'état : il peut dire « verrouillé » alors que la base vient de prolonger ; un rechargement rouvre sans code, et cinq codes faux peuvent finir par rouvrir l'écran [src/components/espace/contexte-espace.tsx:197]
- [x] [Review][Patch] (medium) Un onglet reçoit ses propres messages : lecture en trop, et « session expirée » possible au lieu de « Vous êtes déconnecté. » [src/components/espace/contexte-espace.tsx:79]
- [x] [Review][Patch] (medium) Un code envoyé avant la réponse de « Verrouiller » empêche de prévenir les autres onglets [src/components/espace/contexte-espace.tsx:165]
- [x] [Review][Patch] (medium) Deux appuis sur Échap peuvent faire disparaître l'avertissement si la prolongation a échoué [src/components/fenetre.tsx:49]
- [x] [Review][Patch] (medium) Les erreurs de la base ne laissent aucune trace : une migration oubliée ressemble à une coupure réseau [src/lib/donnees/espace.ts:33, src/lib/donnees/utilisateurs.ts:26]
- [x] [Review][Patch] (medium) Retaper le même chiffre dans une case remplie n'avance pas le curseur ; le chiffre suivant l'écrase [src/components/espace/cases-code.tsx:83]
- [x] [Review][Patch] (low) « Impossible de verrouiller » reste affiché une fois l'espace verrouillé [src/components/espace/coffre.tsx:88]
- [x] [Review][Patch] (low) Un code tapé mais non envoyé réapparaît en revenant sur la page de création [src/app/(application)/bibliotheque/personnel/formulaire-creation.tsx:19]
- [x] [Review][Patch] (low) Les cases sont déclarées « code reçu par SMS » au navigateur [src/components/espace/cases-code.tsx:77]
- [x] [Review][Patch] (medium) Vérification manquante : la vraie durée du blocage, 15 minutes, n'est pas contrôlée [supabase/verifications/0003_espaces_personnels.sql:190]
- [x] [Review][Patch] (medium) Vérification manquante : un espace déjà ouvert le reste pendant un blocage (décision du 24 décembre) [supabase/verifications/0003_espaces_personnels.sql:190]
- [x] [Review][Patch] (medium) Test manquant : un code faux renvoyé par l'action [tests/espace-actions.test.ts]
- [x] [Review][Patch] (medium) Test manquant : créer, verrouiller et signaler l'activité quand tout va bien [tests/espace-actions.test.ts]
- [x] [Review][Patch] (medium) Test manquant : une panne pendant le contrôle de session n'est pas une session expirée [tests/espace-actions.test.ts]
- [x] [Review][Patch] (medium) Test manquant : la liste des utilisateurs quand elle réussit [tests/espace-actions.test.ts]
- [x] [Review][Patch] (medium) Test manquant : page introuvable pour un collaborateur [src/app/(application)/admin/page.tsx:31]
- [x] [Review][Patch] (medium) Test manquant : les règles d'affichage du minuteur, de l'avertissement et du verrouillage [src/components/espace/contexte-espace.tsx]
- [x] [Review][Patch] (medium) Test manquant : la date d'inscription à l'heure de Paris [src/lib/dates.ts:9]

**Corrections construites le 24 décembre.** Contrôles : 112 tests automatiques, 50 vérifications SQL sur une base locale, lint et construction sans erreur, 58 essais à l'écran sur 58 avec un faux Supabase. Ces essais ont montré un défaut de plus, corrigé aussi : sur la page de création, corriger un code déjà complet envoyait le curseur dans la confirmation. Migration 0004 et vérification lancées par le porteur de projet le 24 décembre : 50 « OK » sur 50. Essais à l'écran faits par le porteur de projet avec le vrai Supabase le 24 décembre : réussis.

**Rejected**

- `false` — Les autres onglets affichent « session expirée » après une déconnexion : leur session est réellement fermée.
- `false` — Une activité pendant l'avertissement ne prolonge pas : choix noté dans le plan de la story 1.7.
- `false` — Le code n'est pas demandé tout seul hors de la page de l'espace : comportement prévu, avec « Ouvrir » dans le coffre.
- `false` — La case « J'ai compris » est toujours envoyée cochée : le formulaire bloque l'envoi sans elle.
- `false` — Codes évidents acceptés : EXPERIENCE.md prévoit un conseil, pas un refus.
- `false` — Chiffres visibles pendant la saisie : conforme à l'écran validé.
- `false` — Changer le secret rend les codes inutilisables : limite connue, écrite dans `preuve.ts` et dans le suivi. À reprendre lors de la mise en ligne.
- `low` — Un appel direct à la base peut créer un espace avec une preuve quelconque : ne touche que l'espace de son auteur.
- `low` — Fermeture jusqu'à une minute plus tôt : signalé et accepté par le porteur de projet.
- `low` — Plusieurs onglets envoient plus d'un signal par minute : sans effet visible.
- `low` — Le nombre d'essais restants disparaît quand la fenêtre est rouverte : le blocage reste exact ; demanderait un nouvel état dans la base.
- `low` — Un ancien affichage du serveur peut arriver après un verrouillage : seulement avec « Réessayer » dans `/admin` ; la base reste verrouillée.
- `low` — « Réessayer » sans signe d'attente dans l'espace personnel : gêne légère, pendant une panne.
- `low` — Le focus quitte les cases au moment du blocage : le message est annoncé, et la fenêtre reste utilisable au clavier. À revoir pendant l'essai avec NVDA.
- `low` — Aucun délai maximum si le serveur ne répond jamais : l'écran se verrouille quand même à l'heure.
- `low` — Titre d'onglet « Page introuvable » pour l'administrateur pendant une panne.
- `low` — Compte sans profil dans le script du rôle : le résultat vide le montre, et l'opération est déjà faite.
- `low` — Un seul administrateur garanti par le script, pas par la base : aucun écran ne peut changer un rôle.
