---
title: "L'administrateur consulte la liste des utilisateurs"
type: feature
ticket: 4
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

**Traces:** E01-REQ-18, E01-REQ-19, E01-REQ-20, E01-REQ-21, INV-12, INV-13, INV-21, INV-22

**Problem:** L'administrateur ne sait pas qui utilise la plateforme.

**Approach:** Une fonction de la base vérifie le rôle et rend la liste ; la page `/admin` l'affiche en lecture seule.

## Boundaries & Constraints

**Always:** INV-12, INV-13, INV-21, INV-22. Les cas à vérifier sont ceux du tableau « Verification » de la [fiche](story-l-administrateur-consulte-la-liste-des-utilisateurs.md).

**Never:** utiliser la clé `service_role` ; construire les onglets « Documents partagés » et « Catégories » (E02) ; donner une information sur les espaces personnels.

</frozen-after-approval>

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0002_liste_utilisateurs.sql` -- la fonction `lister_utilisateurs`
- [x] `supabase/verifications/0002_liste_utilisateurs.sql` -- 16 contrôles
- [x] `supabase/operations/donner-role-administrateur.sql` -- le rôle, pour un seul compte
- [x] `src/app/(application)/admin/` -- page, squelette et erreur
- [x] `src/components/cadre-application.tsx`, `src/app/(application)/layout.tsx` -- lien réservé à l'administrateur

**Acceptance Criteria:** ceux de la fiche.

## Implementation Notes

- Écart avec la fiche, demandé par le porteur de projet le 24 décembre : pas de clé `service_role`. Deux cas de la fiche ne s'appliquent donc plus : « clé secrète rendue fausse » (l'erreur se voit en ouvrant `/admin` **avant** de lancer la migration 0002) et « chercher `sb_secret_` » (aucune clé secrète n'existe).
- « service_role : seulement les droits utiles à la liste » devient : aucun droit.
- La liste est rendue par la page, sans action à appeler : le contrôle « appeler directement l'action » se fait dans la base, par le script SQL.
- Essais à l'écran sur la version construite, avec un faux Supabase local et des comptes inventés : 11 essais réussis sur 11.
- Essais du porteur de projet avec le vrai projet Supabase, le 24 décembre : tous réussis. Story validée.

## Review Triage Log

Pas de revue par un relecteur indépendant : les relecteurs BMAD sont des assistants séparés, à lancer seulement si le porteur de projet le demande. L'IA a relu elle-même son travail.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
