---
id: 11
type: story
title: "2.9 — Gérer ses dossiers clients sans perdre son travail"
parent: epic-bibliotheque
covers: [E02-REQ-30, E02-REQ-31, E02-REQ-32]
invariants: [INV-3, INV-4, INV-5, INV-32]
okrs: [OKR-4]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [10]
refined: true
hitl: false
risk: high
---

# 2.9 — Gérer ses dossiers clients sans perdre son travail

## Description

« Modifier », « Remplacer le fichier » et « Supprimer » marchent aussi pour un dossier personnel, espace ouvert. Si l'espace se verrouille pendant la saisie, elle est masquée, puis revient après le bon code.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Modifier, remplacer, supprimer | Comme pour un document partagé ; l'ancien fichier est effacé | Essai à l'écran, script SQL |
| Verrouillage pendant la saisie | Rien n'est lisible. Après le code : le même texte, le même fichier choisi, au même champ | Essai à l'écran, test automatique |
| Enregistrer, alors que l'espace vient de se verrouiller | Rien n'est enregistré, le code est demandé, la saisie est gardée et un message le dit | Test automatique |
| Aucun partage possible | « Un document personnel ne peut jamais être partagé. » | Essai à l'écran |
| Changer la visibilité | La base refuse, dans les deux sens | Script SQL |
| B contre A, espace de B ouvert ; administrateur | Ni lire, ni modifier, ni supprimer le dossier de A ou son fichier | Script SQL |
| A, espace verrouillé | Refusé aussi | Script SQL |

## Choix techniques

- La saisie masquée est retirée de la page ; elle reste seulement en mémoire, dans l'onglet ouvert (ARCHITECTURE.md). Recharger ou fermer l'onglet la perd, après la question du navigateur.
- Si l'enregistrement d'un dossier échoue après l'envoi de son fichier, ce fichier est effacé.

## Hors de cette fiche

Droits de l'administrateur sur les documents partagés (2.11), corbeille, brouillon gardé après la fermeture de l'onglet.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-4)
- plan commun du lot — [plan-lot-4-dossiers-personnels.md](plan-lot-4-dossiers-personnels.md)
