---
id: 2
type: story
title: "2.1b — Voir la liste des documents partagés"
parent: epic-bibliotheque
covers: [E02-REQ-04]
invariants: [INV-2, INV-21]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [1]
refined: true
hitl: false
risk: medium
---

# 2.1b — Voir la liste des documents partagés

## Description

La page « Bibliothèque » montre à toute l'équipe les documents partagés, du plus récent au plus ancien. Le lien « Bibliothèque » remplace « Mon espace personnel » dans le menu ; l'espace devient le second onglet.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Un second compte ouvre ou actualise la bibliothèque | Le document ajouté par le premier est en tête, avec « 🌐 Partagé », en moins de 10 secondes | Essai à l'écran |
| Bibliothèque vide | « La bibliothèque est vide » et « Ajouter un document » | Test automatique |
| Chargement, puis panne | 6 lignes grises ; « Impossible de charger la bibliothèque. » et « Réessayer » | Test automatique |
| 1280, 768, 390 et 320 px, clavier seul | Tout est lisible, sans défilement horizontal | Test automatique |

## Hors de cette fiche

Recherche (2.10), badge « Nouveau » (3.2), mise à jour d'une page déjà ouverte sans l'actualiser.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-3)
- plan commun du lot — [plan-lot-1-bibliotheque.md](plan-lot-1-bibliotheque.md)

## Notes

- Decision: 2026-12-27 — fiche et textes validés par le porteur de projet, après ses essais réussis avec le vrai projet Supabase.
