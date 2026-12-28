---
id: 7
type: story
title: "2.6 — Modifier ses documents partagés"
parent: epic-bibliotheque
covers: [E02-REQ-18, E02-REQ-19, E02-REQ-20, E02-REQ-21]
invariants: [INV-10, INV-21]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [6]
refined: true
hitl: true
risk: high
---

# 2.6 — Modifier ses documents partagés

## Description

Le formulaire d'ajout sert aussi à modifier, à l'adresse `/documents/{id}/modifier`, avec les champs déjà remplis. Un texte collé se change dans sa zone de texte ; un fichier se change avec « Remplacer le fichier ». La base vérifie elle-même que la personne est l'auteur.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Titre, texte, catégorie, mots-clés changés | La page du document montre la nouvelle version ; un second compte la voit aussi | Essai à l'écran, test automatique |
| Saisie vide ou fausse | Mêmes refus qu'à l'ajout ; rien n'est enregistré | Test automatique |
| « Remplacer le fichier » | Le nouveau texte s'affiche, le nouveau fichier se télécharge, l'ancien est effacé | Essai à l'écran, test automatique, script SQL |
| Fichier non remplacé | Le fichier et son texte ne changent pas | Test automatique |
| Document d'un collègue | « Modifier » est absent ; l'adresse tapée à la main affiche la page introuvable ; la base refuse | Essai à l'écran, test automatique, script SQL |
| Quitter avec des changements : lien, « Annuler », « Se déconnecter », flèche Retour | « Quitter sans enregistrer ? Vos modifications seront perdues. », « Quitter » ou « Rester sur la page ». Aussi à l'ajout | Essai à l'écran, test automatique |
| Fermer ou recharger l'onglet avec des changements | Le message du navigateur, que nous ne pouvons pas réécrire | Essai à l'écran de l'IA |
| Déconnexion automatique après 30 minutes | Jamais retenue par la fenêtre | Test automatique |

## Hors de cette fiche

Droits de l'administrateur et « Modifié par » (2.11), documents personnels (2.8, 2.9), préparation par l'IA, transformer un texte collé en fichier.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-4)
- plan commun du lot — [plan-lot-3-modifier-supprimer.md](plan-lot-3-modifier-supprimer.md)
