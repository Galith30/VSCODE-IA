---
title: "Un utilisateur crée son espace personnel"
type: feature
ticket: 5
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

**Traces:** E01-REQ-22, E01-REQ-23, E01-REQ-24, E01-REQ-25, E01-REQ-26, INV-12, INV-21, INV-22, INV-23, INV-24, OKR-4

**Problem:** Aucun endroit protégé n'existe pour les dossiers clients.

**Approach:** Deux tables fermées à tous, des fonctions SQL, et un écran de création. Le serveur envoie à la base une preuve (HMAC du code), jamais le code.

## Boundaries & Constraints

**Always:** INV-12, INV-21, INV-22, INV-23, INV-24. Les cas à vérifier sont ceux du tableau « Verification » de la [fiche](story-un-utilisateur-cree-son-espace-personnel.md).

**Never:** proposer de changer un code ; afficher un bouton vers l'ajout de document (2.8) ; archiver (1.9).

</frozen-after-approval>

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0003_espaces_personnels.sql` -- tables, droits et fonctions, communs aux tâches 5 à 7
- [x] `supabase/verifications/0003_espaces_personnels.sql` -- 43 contrôles, tout est annulé à la fin
- [x] `src/lib/espace/` -- cases du code, preuve, lecture des réponses
- [x] `src/lib/donnees/espace.ts`, `src/app/(application)/actions.ts` -- accès et actions
- [x] `src/app/(application)/bibliotheque/personnel/` -- page et formulaire de création

**Acceptance Criteria:** ceux de la fiche.

## Implementation Notes

- Le menu a un lien provisoire « Mon espace personnel » : la page « Bibliothèque », qui doit y mener, arrive avec la 2.1.
- L'état vide ne propose pas « Ajouter un dossier client », absent jusqu'à la 2.8.
- `next.config.ts` : `logging.serverFunctions` désactivé, sinon `next dev` écrirait les codes et les mots de passe dans le terminal.
- Essais à l'écran sur la version construite, avec un faux Supabase local et des comptes inventés : 31 essais réussis sur 31, communs aux tâches 5 à 7.
- Essais du porteur de projet avec le vrai projet Supabase, le 24 décembre : tous réussis. Story validée.

## Review Triage Log

Pas de revue par un relecteur indépendant : les relecteurs BMAD sont des assistants séparés, à lancer seulement si le porteur de projet le demande. L'IA a relu elle-même son travail.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
