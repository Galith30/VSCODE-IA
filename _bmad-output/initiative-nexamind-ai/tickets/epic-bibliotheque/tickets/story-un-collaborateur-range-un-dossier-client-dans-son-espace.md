---
id: 10
type: story
title: "2.8 — Ranger un dossier client dans son espace"
parent: epic-bibliotheque
covers: [E02-REQ-25, E02-REQ-26, E02-REQ-27, E02-REQ-28, E02-REQ-29]
invariants: [INV-3, INV-4, INV-5, INV-12, INV-21, INV-25, INV-31]
okrs: [OKR-4]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [9]
refined: true
hitl: true
risk: high
---

# 2.8 — Ranger un dossier client dans son espace

## Description

Le formulaire d'ajout propose « Partagé avec toute l'équipe » ou « Personnel (dossier client) ». Un dossier personnel est lisible par son auteur seulement, quand son espace est ouvert dans cette session. C'est la base qui le garantit.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Ajouter, espace ouvert | Badge « Personnel » avec le cadenas, et catégorie « Dossiers clients », affichée sans pouvoir être changée | Essai à l'écran, script SQL |
| Mon espace, ouvert | La liste de mes dossiers, ou « Votre espace est prêt. » s'il est vide | Essai à l'écran |
| Espace verrouillé | Ni titre ni nombre. L'adresse du dossier demande le code, puis montre le dossier | Essai à l'écran, script SQL |
| Second compte, administrateur | « Page introuvable », que l'espace de l'auteur soit ouvert ou non | Essai à l'écran, script SQL |
| Fichier d'origine | Refusé à un autre, et à l'auteur si son espace est verrouillé | Script SQL, test automatique |
| « Personnel », espace verrouillé | Le code d'abord. Sans le code, le choix reste « Partagé » | Essai à l'écran, test automatique |
| Espace jamais créé, ou bloqué | « Personnel » est inactif, avec la raison | Essai à l'écran de l'IA |
| Fonctions des documents partagés | Import, texte collé, téléchargement, format, nom d'origine, volet de lecture | Essai à l'écran |

## Choix techniques

- Migration `0010_documents_personnels.sql` : chaque dossier est relié à l'espace de son auteur. La base remplit elle-même l'espace et la catégorie.
- L'onglet du navigateur affiche « Dossier client », sans le titre : il resterait lisible après le verrouillage, et dans l'historique.
- « À vous, mais verrouillé » : une fonction de la base répond oui ou non, pour une adresse à la fois (AD-3).

## Hors de cette fiche

Modifier et supprimer (2.9), recherche (2.10), chiffre du tableau de bord (3.1), espace archivé (1.9), IA.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-4)
- plan commun du lot — [plan-lot-4-dossiers-personnels.md](plan-lot-4-dossiers-personnels.md)
