---
id: 12
type: story
title: "2.10 — Chercher par mots exacts"
parent: epic-bibliotheque
covers: [E02-REQ-33, E02-REQ-34, E02-REQ-35]
invariants: [INV-3, INV-5, INV-33]
okrs: [OKR-4]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [11]
refined: true
hitl: true
risk: high
---

# 2.10 — Chercher par mots exacts

## Description

Un champ « Rechercher un mot… » dans la bibliothèque cherche dans le titre, les mots-clés et le texte. Le même champ, dans mon espace ouvert, cherche seulement dans mes dossiers.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Mot du titre, des mots-clés ou du texte | Le document apparaît, avec un extrait et le mot surligné | Essai à l'écran, script SQL |
| Français | Accents, majuscules, singulier et pluriel ne comptent pas | Script SQL |
| Plusieurs mots | Le document doit les contenir tous | Script SQL |
| Filtres | Catégorie et « Mes documents seulement » s'appliquent aux résultats | Essai à l'écran, script SQL |
| Mot absent | « Aucun document ne correspond » et « Effacer les filtres » | Essai à l'écran |
| Mot du dossier d'un collègue | Aucun résultat, aucun nombre, administrateur compris | Script SQL, essai à l'écran |
| Mes dossiers | Trouvés seulement dans mon espace ouvert, jamais dans la bibliothèque | Script SQL, essai à l'écran |

## Choix techniques

- La base cherche, avec les droits de la personne (AD-8). Pas d'extension à installer.
- Titre et mots-clés d'abord, puis du plus récent au plus ancien.
- Dans mon espace, les mots cherchés ne vont pas dans l'adresse : le nom d'un client y resterait après le verrouillage.

## Hors de cette fiche

Recherche par le sens (4.4), Ctrl + K (3.4), début de mot, fautes de frappe.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-5)
- plan commun du lot — [plan-lot-5-recherche-administration.md](plan-lot-5-recherche-administration.md)
