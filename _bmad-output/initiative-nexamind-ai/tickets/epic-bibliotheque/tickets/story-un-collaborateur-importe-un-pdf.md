---
id: 6
type: story
title: "2.5 — Importer un PDF"
parent: epic-bibliotheque
covers: [E02-REQ-15, E02-REQ-16, E02-REQ-17]
invariants: [INV-21]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [5]
refined: true
hitl: false
risk: high
---

# 2.5 — Importer un PDF

## Description

Le navigateur lit le texte du PDF avec pdf.js, avant tout envoi. La page du document montre ce texte et rend l'original.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| PDF avec du texte | « Lecture du PDF… page 2 sur 3 », puis le document s'ouvre avec son texte | Essai à l'écran, test automatique |
| « Télécharger le PDF » | L'original, identique, avec le titre comme nom ; lien valable 60 secondes | Essai à l'écran, test automatique |
| PDF scanné | Refus avant l'envoi : « Ce PDF ne contient pas de texte lisible… » | Essai à l'écran, test automatique |
| PDF abîmé ou protégé | « Ce PDF n'a pas pu être lu… » | Essai à l'écran, test automatique |
| Plus de 500 000 caractères | « Ce document est trop long. Découpez-le en plusieurs documents. » | Test automatique |
| PDF de 19 Mo | Envoyé en entier, avec la progression | Essai à l'écran de l'IA |
| Téléchargement sans connexion, ou document absent | Aucun lien | Test automatique, script SQL |

## Hors de cette fiche

Reconnaissance de texte dans une image, mise en page du PDF, résumé et préparation par l'IA.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-3)
- plan commun du lot — [plan-lot-2-fichiers.md](plan-lot-2-fichiers.md)
