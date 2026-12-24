---
title: "L'espace se referme après 15 minutes sans activité"
type: feature
ticket: 7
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

**Traces:** E01-REQ-36, E01-REQ-37, E01-REQ-38, E01-REQ-39, E01-REQ-40, INV-5, INV-7, INV-25

**Problem:** Un espace laissé ouvert peut être lu par quelqu'un d'autre.

**Approach:** La base décide avec la date de dernière activité ; l'écran affiche le temps restant, avertit et masque à temps, même sans réseau.

## Boundaries & Constraints

**Always:** INV-5, INV-7, INV-25. Les cas à vérifier sont ceux du tableau « Verification » de la [fiche](story-l-espace-se-referme-apres-15-minutes-sans-activite.md).

**Never:** rouvrir un espace expiré sans code ; se fier à l'horloge de l'appareil pour ouvrir.

</frozen-after-approval>

## Tasks & Acceptance

**Execution:**
- [x] `src/components/espace/contexte-espace.tsx` -- compte à rebours, signal d'activité
- [x] `src/components/espace/fenetres-espace.tsx` -- avertissement
- [x] `src/components/espace/elements.tsx` -- anneau

**Acceptance Criteria:** ceux de la fiche.

## Implementation Notes

- Pendant l'avertissement, seul « Rester ouvert » (ou Échap) prolonge : taper Tab pour choisir un bouton ne compte pas.
- Avant d'avertir, l'écran redemande l'état : un autre onglet a pu prolonger.
- Essais à l'écran sur la version construite, avec un faux Supabase local et des comptes inventés : 31 essais réussis sur 31, communs aux tâches 5 à 7. Les 14 et 15 minutes ont été jouées en reculant l'heure enregistrée dans la base d'essai.
- Essais du porteur de projet avec le vrai projet Supabase, le 24 décembre : tous réussis. Story validée.

## Review Triage Log

Pas de revue par un relecteur indépendant : les relecteurs BMAD sont des assistants séparés, à lancer seulement si le porteur de projet le demande. L'IA a relu elle-même son travail.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
