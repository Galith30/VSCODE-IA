---
id: 3
type: story
title: "2.2 — Classer et filtrer les documents"
parent: epic-bibliotheque
covers: [E02-REQ-05, E02-REQ-06, E02-REQ-07, E02-REQ-08]
invariants: [INV-2]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [2]
refined: true
hitl: false
risk: medium
---

# 2.2 — Classer et filtrer les documents

## Description

Un collaborateur réduit la liste avec deux filtres, et donne jusqu'à 5 mots-clés à un document au moment de l'ajouter.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Filtre « Facturation » | Seulement les documents de cette catégorie | Essai à l'écran, script SQL |
| « Mes documents seulement » | Seulement les miens | Essai à l'écran, script SQL |
| Un sixième mot-clé | Refusé, avec un message ; la base le refuse aussi | Essai à l'écran, script SQL |
| Aucun résultat | Un message et « Effacer les filtres » | Essai à l'écran |
| Plus de 20 documents | « Afficher plus » montre les suivants, sans remonter la page | Test automatique |

## Choix

- Les filtres sont dans l'adresse de la page : le bouton Retour et un lien envoyé à un collègue les gardent.
- Un mot-clé fait 30 caractères au maximum.
- Sur téléphone, les filtres sont derrière un bouton « Filtres » (EXPERIENCE.md, Responsive).

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-3)
- plan commun du lot — [plan-lot-1-bibliotheque.md](plan-lot-1-bibliotheque.md)

## Notes

- Decision: 2026-12-27 — fiche et textes validés par le porteur de projet, après ses essais réussis avec le vrai projet Supabase.
