---
title: "Préparer les documents pour l'IA et limiter le coût"
type: feature
ticket: ''
created: '2026-12-30'
status: built
baseline_revision: '33a1f6519b64d1ab8fae219ba305b9e77bb3e154'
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

**Traces:** E03-REQ-01 à E03-REQ-12, INV-22, INV-25, INV-26, INV-34, OKR-5

**Problem:** L'IA ne peut encore utiliser aucun document, et rien ne limite son coût.

**Approach:** Une migration ajoute pgvector, les passages, le statut et les usages. Après l'enregistrement, le serveur prépare le document avec `gemini-embedding-2`, et l'écran suit le statut. Ordre : 4.1a, 4.1b, 4.2, dans un seul lot.

## Boundaries & Constraints

**Always:** la base décide des droits, même sans passer par l'écran. Le texte est lu avec la session de la personne ; un dossier personnel n'est lu, envoyé à Gemini et écrit que si son espace est ouvert. Les passages d'une ancienne version sont refusés. La réserve de coût précède chaque appel. Les clés restent côté serveur ; les journaux ne contiennent ni texte, ni clé, ni message de Google. Tests avec un faux Gemini et un faux Supabase.

**Décisions du porteur de projet, 2026-12-30 :** la clé secrète Supabase (`SUPABASE_SECRET_KEY`) sert à écrire passages, statuts et usages. Elle reste dans `src/lib/supabase/admin/`, avec un test qui prouve qu'elle n'arrive jamais dans le navigateur. La base lui donne seulement les droits nécessaires, contrôlés par le script SQL. Pour les essais à limites abaissées : fichier, ligne, valeur à mettre et à remettre ; avant le commit, vérifier que les vraies limites sont revenues.

**Never:** vrai appel à Gemini sans accord ; lire `.env.local` ; exécuter une migration ; script connecté ; clé secrète dans un test ; commit avant validation ; Vercel ; documents existants et filtre « Erreur » (4.3) ; recherche par le sens (4.4) ; résumé (4.10).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E03-REQ-01 | Ajout | Texte ordinaire | « En préparation » → « Prêt » | — |
| E03-REQ-05 | Titre, texte ou fichier changé | Document « Prêt » | Passages retirés, nouvelle préparation | — |
| E03-REQ-06 | Changement pendant l'appel | Version dépassée | Anciens passages refusés | La nouvelle préparation continue |
| E03-REQ-08 | Espace verrouillé pendant l'appel | Dossier personnel | Rien n'est écrit | « Erreur », « Réessayer » une fois ouvert |
| E03-REQ-09 | 31e préparation | Limite 30 | Document enregistré | Message de la limite du jour |
| E03-REQ-10 | Plafond atteint | Second compte | Aucun appel | Même message, bibliothèque utilisable |
| E03-REQ-11 | Minute pleine | Long texte | Attente, puis suite | — |
| E03-REQ-12 | 429 répété | Faux Gemini | 3 nouveaux essais | « Erreur » et « Réessayer » |
| E03-REQ-07 | Clé absente, panne, 30 s sans réponse | — | Document lisible | « Erreur » et « Réessayer » |

</frozen-after-approval>

## Code Map

- `supabase/migrations/0010`, `0011`, `0012` -- règles d'accès de `documents`, `espace_est_ouvert`, fonctions de lecture à compléter avec le statut. Toute nouvelle colonne de `documents` : `set statistics 0`
- `supabase/migrations/0008` -- `augmenter_version_document` : version selon texte et fichier ; ajouter le titre
- `supabase/verifications/0010_documents_personnels.sql` -- `jouer`, `forcer`, `a_l_aveugle` : modèle du nouveau script
- `supabase/operations/charger-demonstration.sql` -- insère sans personne connectée : ces documents restent sans statut jusqu'à la 4.3
- `src/app/api/documents/route.ts`, `[id]/route.ts` -- POST et PUT : y brancher `after` ; `cookies` y est permis dans `after`
- `src/lib/donnees/documents.ts` -- schémas et seul accès aux documents
- `src/components/documents/elements.tsx` -- `InfosDocument`, commun à la liste, au volet et à la page
- `src/lib/donnees/journal.ts` -- modèle des traces sans contenu
- `tests/documents-routes.test.ts` -- faux Supabase à étendre

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0013_preparation_ia.sql` -- extension `vector`, `passages`, `usages_ia`, statut, déclencheurs, règles, droits, fonctions de réserve et d'écriture
- [x] `supabase/verifications/0013_preparation_ia.sql` -- B contre A et administrateur contre A sur chaque nouvelle table, espace ouvert puis verrouillé ; limites ; droits exacts
- [x] `src/lib/ia/` -- configuration, découpage, appel Gemini, préparation (4.1a), nouveaux essais (4.1b)
- [x] `src/lib/supabase/admin/` -- seul endroit de la clé retenue
- [x] `src/app/api/documents/`, `src/app/(application)/documents/actions.ts` -- lancer après la réponse, donner le statut, « Réessayer »
- [x] `src/components/documents/`, écrans -- statut, bandeaux, suivi toutes les 3 secondes pendant une préparation
- [x] `tests/` -- découpage, limites, 429, version, espace verrouillé, écran, clé absente du navigateur
- [x] `docs/` -- ARCHITECTURE.md (limites de Google, modèles vérifiés, AD-5, AD-7, AD-13), EXPERIENCE.md, suivi du sprint 6, journal

**Acceptance Criteria:** ceux des fiches 1, 2 et 3.

## Implementation Notes

- La clé secrète n'a aucun droit direct sur les tables : elle appelle cinq fonctions `security definer`, qui revérifient la personne et l'espace ouvert.
- Le statut se demande en POST : une lecture en GET compterait comme une activité et repousserait la déconnexion après 30 minutes.
- Les envois sont aussi limités en tokens (15 000), car 20 passages denses pouvaient dépasser la minute de Google.
- Chaque préparation a un numéro (`preparation`), effacé quand le titre, le texte ou le fichier change.
- Base locale à une seule connexion : les demandes vraiment simultanées n'y sont pas testables.

## Plan Change Log

## Review Triage Log

| # | Remarque | Verdict | Suite et preuve |
|---|---|---|---|
| 1 | La raison d'un document partagé laisse deviner l'activité personnelle | medium | Corrigé : une seule raison `limite`, sans dire laquelle |
| 2 | L'estimation de `passages` suit le volume des dossiers personnels | medium | Mesuré (10 pour 2 000 passages), corrigé par une seconde condition (1) |
| 3 | La clé secrète a d'office accès aux fichiers et aux comptes | medium | Pouvoir de Supabase, non utilisé par le code. Écrit dans la migration, ARCHITECTURE.md et le suivi |
| 4 | Un refus du plafond use une préparation | medium | Corrigé, une ligne SQL ajoutée (112) |
| 5 | « Réessayez demain » trop prudent entre minuit et 9 h pour la limite de Google | low | Rejeté : message prudent, et un refus ne coûte plus rien |
| 6 | Réserve trop faible | low | Corrigé pour les pannes 5xx, qui gardent la réserve. Estimation des longs codes : limite écrite dans ARCHITECTURE.md |
| 7 | « Réessayer » dans le volet ne met pas la liste à jour | medium | Corrigé, test ajouté |
| 8 | Le suivi continue pour un document supprimé | low | Corrigé, test ajouté. Une panne reste réessayée toutes les 3 s : voulu |
| 9 | Une réponse en retard remplace un état plus récent | low | Corrigé, test ajouté |
| 10 | Focus perdu dans la liste après « Réessayer » | medium | Corrigé, test ajouté |
| 11 | Sans clé Supabase, 2 minutes d'attente puis « s'est arrêtée » | low | Rejeté : erreur de réglage, notée dans le journal du serveur ; l'écran ne reste pas bloqué |
| 12 | Messages écrits comme si le lecteur était l'auteur | low | Corrigé : « Ce document », raison unique |
| 13 | Demandes simultanées non prouvées | medium | Exact : une seule connexion sur la base locale. Écrit comme non vérifié dans le suivi ; verrou relu par deux fois |

## Design Notes

- **Passages :** environ 1 800 caractères, 180 répétés, coupés aux paragraphes. Format de Google : `title: {titre} | text: {passage}`, 768 nombres, déjà normalisés. Plusieurs textes dans un même contenu donnent un seul vecteur : un contenu par passage.
- **Demandes comptées par passage :** Google ne dit pas si un envoi groupé compte pour une ou plusieurs ; on retient le cas le plus prudent.
- **Attente partagée :** la fonction de réserve compte la dernière minute dans `usages_ia`, sous un verrou, et rend le temps à attendre. Cela vaudra aussi avec plusieurs serveurs.
- **Long texte :** chaque étape note l'heure ; les 2 minutes d'AD-7 partent de la dernière nouvelle, pas du début.

## Verification

**Commands:**
- `npx vitest run --maxWorkers=2`, `npm run lint`, `npm run build`, l'un après l'autre -- expected: aucune erreur
- migrations et scripts de `supabase/verifications/` sur une base locale jetable -- expected: « OK » partout

**Manual checks (if no CLI):**
- 8 essais à l'écran au maximum, par le porteur de projet, après la migration
