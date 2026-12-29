---
id: 13
type: story
title: "2.11 — Gérer tous les documents partagés"
parent: epic-bibliotheque
covers: [E02-REQ-36, E02-REQ-37, E02-REQ-38, E02-REQ-39]
invariants: [INV-10, INV-11, INV-12, INV-21, INV-32]
okrs: [OKR-4]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [12]
refined: true
hitl: true
risk: high
---

# 2.11 — Gérer tous les documents partagés

## Description

L'administrateur modifie, reclasse et supprime tout document partagé, depuis la bibliothèque ou l'onglet « Documents partagés » de l'administration.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Modifier le document d'un autre | Sa page affiche « Modifié par », le nom et la date | Essai à l'écran, script SQL |
| Remplacer son fichier | Le nouveau se télécharge, l'ancien est effacé | Essai à l'écran, script SQL |
| « Changer de catégorie » | Une petite fenêtre, puis « Catégorie modifiée. » | Essai à l'écran |
| Supprimer | Le document disparaît, son fichier n'est plus téléchargeable, puis il est effacé | Essai à l'écran, script SQL |
| Dossiers personnels | Absents de la liste, sans nombre ; ni lire, ni modifier, ni supprimer, ni toucher au fichier | Script SQL |
| Collaborateur | Ni bouton, ni page ; la base refuse | Essai à l'écran, script SQL |

## Choix techniques

- « Modifié par » et la date sont écrits par la base, à chaque vrai changement, auteur compris.
- L'auteur ne change pas. Le nouveau fichier va dans le dossier de l'auteur.
- La base note les fichiers libérés par un document **partagé** : l'administrateur n'efface que ceux-là.

## Hors de cette fiche

Statut « Erreur » (4.3), historique des modifications, action sur plusieurs documents à la fois.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-5)
- plan commun du lot — [plan-lot-5-recherche-administration.md](plan-lot-5-recherche-administration.md)
