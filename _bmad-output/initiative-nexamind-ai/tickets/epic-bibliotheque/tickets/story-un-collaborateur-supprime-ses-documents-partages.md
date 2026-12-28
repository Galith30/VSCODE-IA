---
id: 8
type: story
title: "2.7 — Supprimer ses documents partagés"
parent: epic-bibliotheque
covers: [E02-REQ-22, E02-REQ-23, E02-REQ-24]
invariants: [INV-11, INV-21, INV-32]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [7]
refined: true
hitl: false
risk: high
---

# 2.7 — Supprimer ses documents partagés

## Description

« Supprimer » est dans la liste et sur la page du document, pour son auteur seulement. Le document est retiré d'abord, puis son fichier : si le fichier ne s'efface pas, plus personne ne peut déjà le lire.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| « Supprimer » | « Supprimer « {titre} » ? Il disparaîtra de la bibliothèque, avec son fichier. Cette action est définitive. » Le clavier est sur « Annuler » | Essai à l'écran |
| Confirmer | « Document supprimé. », il quitte la liste, et son adresse affiche la page introuvable | Essai à l'écran, test automatique |
| Fichier d'origine | Il n'est plus téléchargeable, même avec un lien gardé | Essai à l'écran de l'IA, script SQL |
| « Annuler » ou Échap | Rien ne change | Essai à l'écran |
| Document d'un collègue | « Supprimer » est absent ; la base refuse | Essai à l'écran, script SQL |
| Panne | Une erreur dans la fenêtre ; on peut réessayer | Essai à l'écran de l'IA, test automatique |

## Hors de cette fiche

Droits de l'administrateur (2.11), documents personnels (2.9), corbeille ou annulation, extraits cités par l'assistant (4.6).

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-4)
- plan commun du lot — [plan-lot-3-modifier-supprimer.md](plan-lot-3-modifier-supprimer.md)
