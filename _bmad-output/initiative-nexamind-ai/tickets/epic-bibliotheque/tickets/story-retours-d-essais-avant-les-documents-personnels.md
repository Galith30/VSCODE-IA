---
id: 9
type: story
title: "Retours d'essais — Télécharger, retrouver et remplacer plus facilement"
parent: epic-bibliotheque
covers: []
invariants: [INV-10, INV-11, INV-21]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [8]
refined: true
hitl: false
risk: high
---

# Retours d'essais avant la 2.8

## Description

Six retours donnés après les essais de 2.6 et 2.7. Les droits ne changent pas : seul l'auteur modifie ou supprime.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| « Télécharger », dans la liste et sur la page | Pour toute personne qui peut lire : le fichier d'origine, ou un `.txt` pour un texte collé | Essai à l'écran, test automatique, script SQL |
| Format dans la liste | PDF, TXT, Markdown ou Texte | Essai à l'écran |
| Nom d'origine | « Fichier actuel : Congés et absences.txt », et ce nom au téléchargement. Sans nom enregistré : le titre | Essai à l'écran, script SQL |
| Remplacer un fichier | Le titre prend le nom du nouveau fichier, avec un message et « Reprendre l'ancien titre ». Il se modifie à la main | Essai à l'écran, test automatique |
| « Verrouillé » et « Ouvert », en haut sur tablette et téléphone | Le premier ouvre la fenêtre du code, le second mène à l'espace personnel | Essai à l'écran, test automatique |
| Catégorie dans la liste | Un clic filtre ; « Partagé » n'a pas l'aspect d'un bouton | Essai à l'écran, test automatique |
| Téléphone | Les boutons tiennent, dès 320 px | Essai à l'écran de l'IA |

## Choix techniques

- Migration `0009_nom_fichier.sql` : une colonne `nom_fichier`, contrôlée par la base ; la liste rend le format. Aucune règle d'accès ne change.
- Le téléchargement lit d'abord le document avec les droits de la personne connectée, puis crée un lien valable 60 secondes.

## Hors de cette fiche

Les documents personnels : les mêmes fonctions s'y appliqueront avec la 2.8, espace ouvert.

## References

- parent — [E02](../epic-bibliotheque.md)
- suivi et essais — [suivi-sprint-4.md](../../../../../docs/suivi-sprint-4.md#petit-lot--mes-retours-dessais-avant-la-28)
