---
id: 4
type: story
title: "4.3 — Préparer les documents déjà présents"
parent: epic-recherche
covers: [E03-REQ-13, E03-REQ-14, E03-REQ-15]
invariants: [INV-12, INV-25, INV-34]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [1, 3]
refined: true
hitl: true
risk: high
---

# 4.3 — Préparer les documents déjà présents

## Description

Un document ajouté avant l'IA est « À préparer ». L'administrateur prépare tous les documents partagés avec un seul bouton. Un dossier personnel se prépare par son auteur seul, espace ouvert.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Document jamais préparé | « À préparer », en gris, et « Ce document n'a pas encore été préparé. » « Erreur » reste réservé aux vraies pannes | Essai à l'écran, test automatique |
| « Réessayer » | Sur sa page et dans le volet, pour qui peut le modifier. Le document devient « Prêt » | Essai à l'écran |
| Bouton groupé | Dans l'administration, « Préparer les documents (18) » les prépare un par un et montre « 7 sur 18 ». Page fermée : on reclique, et il reprend ceux qui restent | Essai à l'écran, test automatique |
| Limite ou panne | Le bouton s'arrête et dit pourquoi. Chaque document compte dans les 30 du jour | Test automatique |
| Espace verrouillé | Un dossier personnel ancien ne peut pas être préparé | Essai à l'écran, script SQL |
| Filtre par statut | Dans l'administration : « À préparer », « En préparation », « Prêt », « Erreur ». Aucun dossier personnel, même en nombre | Essai à l'écran, script SQL |

## Choix techniques

- Aucun nouveau statut dans la base, et aucun document changé par la migration : un document lisible sans statut s'affiche « À préparer ».

## Hors de cette fiche

Préparer en groupe des dossiers personnels.

## References

- parent — [E03](../epic-recherche.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-6)
- plan commun du lot — [plan-lot-2-documents-presents-et-recherche.md](plan-lot-2-documents-presents-et-recherche.md)
