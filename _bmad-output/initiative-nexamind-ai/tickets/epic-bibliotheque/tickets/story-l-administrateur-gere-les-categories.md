---
id: 14
type: story
title: "2.12 — Gérer les catégories"
parent: epic-bibliotheque
covers: [E02-REQ-40, E02-REQ-41, E02-REQ-42, E02-REQ-43]
invariants: [INV-12, INV-21, INV-31]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [13]
refined: true
hitl: true
risk: high
---

# 2.12 — Gérer les catégories

## Description

Un onglet « Catégories » dans l'administration : créer, renommer, supprimer.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Créer ou renommer | Le nom apparaît aussitôt dans l'ajout et dans le filtre | Essai à l'écran |
| Nom déjà pris | « Cette catégorie existe déjà. » Majuscules, accents et espaces en trop ne comptent pas | Essai à l'écran, script SQL |
| Catégorie avec des documents | Suppression refusée : « Déplacez d'abord les 3 documents de cette catégorie. » | Essai à l'écran, script SQL |
| « Dossiers clients » | Ni renommée, ni supprimée, et sans nombre | Essai à l'écran, script SQL |
| Collaborateur | La base refuse créer, renommer et supprimer | Script SQL |

## Choix techniques

- Le nombre ne compte que les documents partagés. Pour « Dossiers clients », la base ne rend aucun nombre.
- 50 caractères au maximum, comme dans la base depuis la 2.1.

## Hors de cette fiche

Couleurs, ordre choisi à la main, sous-catégories, déplacer tous les documents d'un coup.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-5)
- plan commun du lot — [plan-lot-5-recherche-administration.md](plan-lot-5-recherche-administration.md)
