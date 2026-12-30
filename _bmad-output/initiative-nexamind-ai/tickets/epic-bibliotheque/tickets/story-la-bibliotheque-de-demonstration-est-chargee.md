---
id: 16
type: story
title: "2.13b — Créer les comptes et charger la bibliothèque"
parent: epic-bibliotheque
covers: [E02-REQ-44, E02-REQ-45, E02-REQ-46, E02-REQ-47, E02-REQ-49]
invariants: [INV-3, INV-12, INV-21, INV-31]
okrs: [OKR-4]
context: [docs/ARCHITECTURE.md, docs/EXPERIENCE.md]
after: [15]
refined: true
hitl: true
risk: high
---

# 2.13b — Créer les comptes et charger la bibliothèque

## Description

Le porteur de projet crée les comptes à l'écran, puis lance deux scripts SQL séparés : nettoyer, et charger. Les listes montrent aussi la date de modification.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Charger | 20 documents, chaque dossier dans l'espace de son auteur | Script SQL, essai à l'écran |
| Charger deux fois | Aucun doublon, textes de départ revenus | Essai |
| Compte ou espace absent, nom en double | Rien n'est écrit, le message dit quoi faire | Base locale |
| Nettoyer | Montre d'abord ; supprime après « SUPPRIMER » ; garde trois comptes, les catégories et les réglages | Base locale, puis porteur de projet |
| Questions pièges | 0 résultat sur 10 | Script SQL, essai à l'écran |
| Date de modification | Dans la bibliothèque, l'espace et la recherche, seulement après une modification | Tests, script SQL, essai à l'écran |

## Choix techniques

- Ici, l'administrateur est le compte du porteur de projet. « Sophie Martin » sera créée dans la base de démonstration (story 2.14).
- Chaque document a un identifiant fixe : c'est ce qui évite les doublons, et ce qui protège ces 20 documents du nettoyage.
- Aucun e-mail, mot de passe ou code dans les scripts.

## Hors de cette fiche

IA, vecteurs, résumés, base en ligne, tri par date de modification.


## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-5)
- plan commun du lot — [plan-lot-6-bibliotheque-demonstration.md](plan-lot-6-bibliotheque-demonstration.md)
