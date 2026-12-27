---
id: 4
type: story
title: "2.3 — Lire un document sans quitter la liste"
parent: epic-bibliotheque
covers: [E02-REQ-09, E02-REQ-10, E02-REQ-11]
invariants: [INV-2]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [2]
refined: true
hitl: false
risk: low
---

# 2.3 — Lire un document sans quitter la liste

## Description

Un clic sur un titre de la liste ouvre un volet à droite, avec le document complet. Le fermer ramène au même endroit.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Clic sur un titre | Volet à droite : titre, auteur, date, texte complet | Essai à l'écran |
| Échap, ✕ ou clic à côté | Le volet se ferme ; même endroit de la liste, focus sur le titre | Essai à l'écran |
| « Ouvrir la page du document » | La page complète s'ouvre | Essai à l'écran |
| Connexion coupée | Une erreur et « Réessayer », qui charge le document au retour du réseau | Essai à l'écran |
| Téléphone | Le volet prend tout l'écran | Test automatique |

## Choix

- Le titre reste un vrai lien : l'ouvrir dans un nouvel onglet mène à la page complète.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-3)
- plan commun du lot — [plan-lot-1-bibliotheque.md](plan-lot-1-bibliotheque.md)

## Notes

- Decision: 2026-12-27 — fiche et textes validés par le porteur de projet, après ses essais réussis avec le vrai projet Supabase.
