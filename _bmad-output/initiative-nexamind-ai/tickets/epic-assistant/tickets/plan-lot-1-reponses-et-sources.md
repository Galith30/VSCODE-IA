---
title: "Répondre avec des sources vérifiées, au fil de l'eau"
type: feature
ticket: ''
created: '2027-01-01'
status: built
baseline_revision: 'dc44e972deac8371209eeb245c95673ce6c7f6fa'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [relecture-independante]
review_loop_iteration: 0
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E04-REQ-01 à E04-REQ-12, INV-14, INV-15, INV-17, INV-18, INV-19, INV-32, INV-34, OKR-1, OKR-2, OKR-3, OKR-4

**Problem:** La recherche trouve des documents, mais personne ne répond à la question. Le seuil seul laisse passer des questions sans réponse.

**Approach:** Une page et une adresse serveur. La base donne 8 passages partagés au plus ; Gemini rend son verdict, ses sources, puis son texte, dans cet ordre ; le code vérifie verdict et sources avant le premier mot affiché.

## Boundaries & Constraints

**Always:** documents partagés seulement, même espace ouvert. Passages envoyés comme des données. Réponse en texte simple. Coût réservé avant chaque appel. Conversation écrite avec la session de la personne ; la clé secrète compte seulement le coût. Clés côté serveur. Faux Gemini dans les tests. Chaque question : une nouvelle conversation. Une panne ne compte pas dans les 30, toute réponse compte. Script de contrôle : même consigne et même code que l'application, 15 demandes par minute au plus, arrêt à la première erreur.

**Never:** réponse sans source vérifiée ; début de réponse remplacé par l'aveu ; vrai appel à Gemini par l'IA ; lire `.env.local` ; exécuter une migration ; script connecté ; Vercel ; commit avant validation ; clic sur une source et « À lire aussi » (4.6), « Arrêter » (4.7), historique (4.8), dossiers personnels (4.9), textes de connexion et d'inscription (lot suivant).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E04-REQ-01 | Réponse | Passages utiles | Texte, puis documents utilisés sans doublon | — |
| E04-REQ-03 | 2 001 caractères | — | Refus, texte gardé | Aucun appel |
| E04-REQ-05 | B contre A | Identifiants de A connus | Rien | — |
| E04-REQ-06 | 31e question, plafond | — | Message propre à chaque cas, question gardée | Aucun appel |
| E04-REQ-07 | 16e demande de la minute | — | « … Réessayez dans une minute. » | Ne compte pas |
| E04-REQ-08 | Verdict « non », ou rien au-dessus du seuil | — | Aveu, sans source | — |
| E04-REQ-09 | Source inconnue, JSON cassé, texte coupé | — | Aveu avant le premier mot ; erreur ensuite | Ne compte pas si erreur |
| E04-REQ-10 | Passage qui contient guillemets et consigne | — | Reste dans sa donnée | — |
| E04-REQ-12 | Clés dans un autre ordre | Sources après le texte | Rien ne s'affiche avant leur vérification | — |
| INV-32 | Document cité supprimé | — | Extrait effacé dans toutes les conversations | — |

</frozen-after-approval>

## Code Map

- `supabase/migrations/0013`, `0014` -- `solder_appel_ia`, `attendre_son_tour_ia`, compteurs : ne pas changer
- `src/lib/ia/gemini.ts`, `formats.ts`, `reglages.ts`, `decouper.ts` -- à réutiliser
- `src/lib/supabase/admin/preparation.ts` -- `appeler`, à partager
- `src/lib/origine.ts`, `src/lib/donnees/session.ts` -- contrôle d'une adresse serveur
- `tests/cle-secrete.test.ts` -- liste des usages de la clé
- `docs/maquettes/assistant.html` -- écran

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0015_assistant.sql` -- trois tables, recherche des passages, enregistrement, trois fonctions de coût, droits
- [x] `supabase/verifications/0015_assistant.sql` -- B et administrateur contre A, pour chaque table ; personnel, suppression, limites, droits exacts
- [x] `src/lib/ia/consigne.ts`, `rediger.ts`, `repondre.ts` -- consigne, lecture de la réponse, déroulé
- [x] `src/app/api/assistant/route.ts`, `src/lib/donnees/conversations.ts`, `src/lib/supabase/admin/questions.ts`
- [x] `src/app/(application)/assistant/`, menu, constellation
- [x] `outils/controler-assistant.mts` -- 18 questions au vrai Gemini, lancé par le porteur de projet
- [x] `tests/` -- chaque ligne de la matrice, et le script avec un faux Google
- [x] `docs/` -- ARCHITECTURE.md, EXPERIENCE.md, DESIGN.md, epics.md, jeux de test, suivi, journal

**Acceptance Criteria:** ceux des fiches 1 à 3.

## Implementation Notes

- Construit le 2027-01-01, sans vrai appel à Gemini ni écriture dans Supabase. Migration, vérification, script et 8 essais faits par le porteur de projet.
- Vérification 0015 : 71 lignes « OK » sur une base locale jetable ; 42 protections retirées une par une, toutes vues.
- Parcours dans Edge avec une fausse base et un faux Gemini : 12 contrôles sur 12, de 320 à 1 280 pixels.
- DESIGN.md n'a pas eu besoin de changer. Le journal est écrit après les essais.

## Plan Change Log

- 2027-01-01 : vérification 71 « OK » sur 71, script 18 réponses bonnes sur 18, 8 essais réussis sur 8. Lot validé par le porteur de projet.
- 2027-01-01, après les 18 vraies réponses, à la demande du porteur de projet : condition dès la première phrase, maximum et minimum, décisions avec date et responsable, vouvoiement et accents revérifiés à la fin. Sécurité inchangée.
- 2027-01-01, après 8 vraies réponses, avec l'accord du porteur de projet : consigne précisée (toutes les étapes d'un « comment », priorité aux délais et montants, accents, vouvoiement). Sécurité et aveu inchangés.
- 2027-01-01, décision du porteur de projet : une réponse coupée après un début de texte compte dans les 30. Le reste de la règle ne change pas.

## Review Triage Log

| # | Point | Décision |
|---|---|---|
| 1 | Réponse de plus de 1 500 tokens : texte, puis erreur | Corrigé : 200 mots au maximum dans la consigne |
| 2a | Une réponse coupée après un début de texte ne compte pas dans les 30 | Corrigé le 2027-01-01, sur décision du porteur de projet : un texte affiché compte |
| 2b | Minute de rédaction pleine : la recherche partait pour rien | Corrigé : refus avant la recherche (migration 0015) |
| 3 | Script : deux titres raccourcis, annoncés « DIFFÉRENTE » | Corrigé |
| 4 | Réseau figé : l'écran restait sur « Je cherche… » | Corrigé : arrêt après 40 secondes |
| 5 | Refus de Google en plein texte : coût remis à 0 | Corrigé : la réserve reste |
| 6 | Autre question déjà tapée : l'ancienne reste dans la bulle, pas dans le champ | Gardé : elle est encore lisible |
| 7 | Verrou des réserves non vérifié | Corrigé : une ligne de plus dans la vérification |
| 8 | `search_path` et `for key share` non vérifiés | Gardé : relus à la main ; le second demande deux sessions |
| 9 | Durée maximale de la route | Avec Vercel (2.14) |
| 10 | Document modifié : l'ancien extrait reste | À décider avec la 4.6 |

## Design Notes

- **Ordre du format :** `trouve`, `passages`, `reponse`. Le texte ne s'affiche qu'après un début conforme ; sinon, tout est lu à la fin.
- **Compteurs séparés :** une rédaction est une ligne `redaction` avec 0 dans `demandes`. Les limites de `gemini-embedding-2` (0013, 0014) ne la comptent donc pas, et ces fonctions ne changent pas. Son coût entre dans le plafond commun.
- **Une question, un échange :** la réponse enregistrée porte le numéro de la question comptée. Personne ne peut donc remplir la base sans passer par l'assistant.

## Verification

**Commands:**
- `npx vitest run --maxWorkers=2`, `npm run lint`, `npx tsc --noEmit`, `npm run build` -- expected: aucune erreur
- migrations et vérifications sur une base locale jetable -- expected: « OK » partout, et chaque protection retirée est vue

**Manual checks (if no CLI):**
- script de contrôle, puis 8 essais à l'écran au maximum, par le porteur de projet
