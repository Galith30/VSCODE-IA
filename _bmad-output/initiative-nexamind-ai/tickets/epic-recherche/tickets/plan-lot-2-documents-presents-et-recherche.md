---
title: "Préparer les documents déjà présents et chercher par le sens"
type: feature
ticket: ''
created: '2026-12-30'
status: built
baseline_revision: '453c36e8b4884c6e430bdca657f7c13d5a759a37'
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

**Traces:** E03-REQ-13 à E03-REQ-20, INV-3, INV-12, INV-15, INV-22, INV-25, INV-26, INV-33, INV-34, OKR-1, OKR-4

**Problem:** Les documents ajoutés avant l'IA n'ont pas de passages, et la recherche ne trouve que des mots exacts.

**Approach:** Un état « À préparer » à l'écran, un bouton groupé et un filtre dans l'administration. Une fonction de la base compare le vecteur de la recherche aux passages autorisés, avec un seuil. Les mots exacts complètent, ou remplacent si l'IA ne peut pas servir.

## Boundaries & Constraints

**Always:** la base décide des droits, avant toute comparaison. Une portée ne mélange jamais partagé et personnel. Le coût est réservé avant chaque appel. Les mots cherchés dans l'espace ne partent que s'il est ouvert, et ne sont écrits nulle part. Clés côté serveur. Faux Gemini dans les tests.

**Décisions du porteur de projet, 2026-12-30 :** bouton groupé dans l'administration, compté dans les 30 du jour. Jamais préparé : « À préparer », sans rouge, sans nouveau statut dans la base ; « Erreur » pour les vraies pannes. Seuil mesuré par un script que le porteur de projet lance : il n'affiche jamais la clé, n'utilise que les textes inventés et s'arrête à « trop de demandes ». Mots exacts ajoutés après les résultats par le sens. Administration : mots exacts seulement. Questions pièges : aucun dossier personnel d'une autre personne.

**Never:** vrai appel à Gemini par l'IA ; lire `.env.local` ; exécuter une migration ; changer un document existant dans la migration ; script connecté ; commit avant validation ; Vercel ; assistant (4.5a).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E03-REQ-13 | Document sans statut | Page, volet, liste | « À préparer », gris ; « Réessayer » si modifiable | Statuts illisibles : rien |
| E03-REQ-14 | Bouton groupé | 18 documents | Un par un, « 7 sur 18 », puis « prêts » | Limite, panne ou session finie : arrêt et raison |
| E03-REQ-15 | Filtre par statut | Administrateur | Documents partagés de ce statut | Statut inconnu : ignoré |
| E03-REQ-16 | Recherche par le sens | Vecteur | Au-dessus du seuil, du plus proche au moins proche, puis mots exacts | — |
| E03-REQ-17 | B contre A | Vecteur du dossier de A | Rien de A | — |
| E03-REQ-18 | IA coupée, minute pleine, 101e recherche, plafond | — | Mots exacts et message | Aucun appel si la limite est atteinte |
| E03-REQ-19 | Espace verrouillé | Recherche personnelle | Rien ne part ; l'écran demande le code | — |
| E03-REQ-20 | Autre filtre, mêmes mots | Moins de 15 minutes | Pas de deuxième recherche comptée | — |

</frozen-after-approval>

## Code Map

- `supabase/migrations/0012` -- `chercher_documents` et `lister_documents` : ne pas changer leur signature, les vérifications 0008 à 0012 la citent
- `supabase/migrations/0013` -- `reserver_appel_ia` compte la minute sur `nature = 'appel'` ; `solder_appel_ia` sert telle quelle ; `espace_ouvert_pour`, `attendre_son_tour_ia`
- `src/lib/donnees/documents.ts` -- `chercher`, `ajouterStatuts`
- `src/lib/ia/gemini.ts`, `src/lib/supabase/admin/preparation.ts` -- appel et réserve à réutiliser
- `src/components/documents/preparation.tsx` -- `relancer`, suivi des statuts en POST
- `src/app/(application)/admin/page.tsx`, `bibliotheque/` -- même liste, mêmes filtres
- `docs/demonstration/` -- textes et recherches lus par le script de mesure

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0014_recherche_par_le_sens.sql` -- nature « recherche », réserve d'une recherche, `statut_affiche`, `trouver_documents` ; droits
- [x] `supabase/verifications/0014_recherche_par_le_sens.sql` -- B et administrateur contre A, espace ouvert puis verrouillé ; seuil, filtres, limites, droits exacts
- [x] `src/lib/ia/` -- réglages, formats envoyés à Google, vecteur d'une recherche avec mémoire courte
- [x] `src/lib/donnees/documents.ts`, `src/lib/documents/` -- sens puis secours, statut « À préparer », filtre
- [x] écrans -- message de secours, « classés par pertinence », bouton groupé, filtre par statut
- [x] `outils/mesurer-seuil.mts` -- mesure du seuil
- [x] `tests/` -- chaque ligne de la matrice, et le script de mesure avec un faux Google
- [x] `docs/` -- ARCHITECTURE.md, EXPERIENCE.md, DESIGN.md, epics.md, jeux de test, suivi, journal

**Acceptance Criteria:** ceux des fiches 4 et 5.

## Implementation Notes

- 2026-12-30 : migration 0014 lancée par le porteur de projet, vérification 48 « OK » sur 48. Seuil mesuré avec le vrai Gemini, réglé à 0,62 : bon document premier 10 fois sur 10, le moins proche à 0,639 ; 3 recherches hors sujet sur 5 sans résultat.
- Contrôles après les corrections de la relecture : types et règles de code sans erreur, 442 tests sur 442, construction réussie, aucune clé dans les fichiers du navigateur. Sur une base locale jetable : vérification 0014 à 48 « OK » sur 48, 24 erreurs volontaires sur 24 vues, vérifications 0001 à 0013 toujours « OK ».
- 2026-12-30 : 8 essais à l'écran réussis sur 8, lot et textes validés par le porteur de projet.
- Pas vérifié : deux demandes exactement au même moment.
- À revoir après l'assistant, si cela gêne : un seul mot peut montrer une dizaine de documents partagés.

## Plan Change Log

## Review Triage Log

Une relecture indépendante, 2026-12-30 : aucune fuite, 7 remarques, 7 corrigées.

| # | Gravité | Remarque | Correction |
|---|---|---|---|
| 1 | medium | Un document toujours refusé bloquait le bouton groupé | Les documents en erreur passent en dernier |
| 2 | low | Un vecteur nul ignorait le seuil | Résultat « NaN » écarté |
| 3 | low | L'espace était vérifié avant l'attente de son tour | Vérifié après |
| 4 | low | Une limite absente était acceptée | Refusée |
| 5 | low | Une panne de Google était recomptée à chaque filtre | Retenue une minute (documents partagés) |
| 6 | low | Le clavier perdait sa place quand le bouton disparaît | Il passe au résultat |
| 7 | low | Le script SQL cherchait des mots courants, qu'un vrai document peut contenir | Mots inventés |

## Design Notes

- **Une nouvelle fonction, rien de remplacé :** `trouver_documents` sert à la recherche par le sens et au filtre par statut. Sans vecteur ni statut, les fonctions actuelles restent en service : l'application marche avant et après la migration.
- **Format de Google :** `task: search result | query: {mots}` pour une recherche, vérifié dans sa documentation le 2026-12-30. Elle ne conseille aucun seuil.
- **Deux lignes d'usage par recherche,** comme pour une préparation : « recherche » compte pour la limite de la personne, « appel » porte le coût et les demandes.
- **Mémoire courte :** le vecteur d'une recherche partagée est gardé 15 minutes dans la mémoire du serveur, par personne. Jamais pour l'espace personnel.

## Verification

**Commands:**
- `npx vitest run --maxWorkers=2`, `npm run lint`, `npm run build` -- expected: aucune erreur
- migrations et vérifications sur une base locale jetable -- expected: « OK » partout, et chaque protection retirée est vue

**Manual checks (if no CLI):**
- script de mesure, puis 8 essais à l'écran au maximum, par le porteur de projet
