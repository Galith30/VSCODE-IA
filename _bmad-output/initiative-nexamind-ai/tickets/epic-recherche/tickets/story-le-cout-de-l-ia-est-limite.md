---
id: 3
type: story
title: "4.2 — Limiter le coût de l'IA"
parent: epic-recherche
covers: [E03-REQ-04, E03-REQ-09, E03-REQ-10, E03-REQ-11]
invariants: [INV-22, INV-34]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [1]
refined: true
hitl: true
risk: high
---

# 4.2 — Limiter le coût de l'IA

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Sous la limite | La préparation se termine normalement | Essai à l'écran |
| 30 préparations dans la journée | Le document est enregistré ; je lis que la limite du jour est atteinte | Essai à l'écran, limite abaissée |
| Plafond commun de 1 $ | Un second compte est bloqué aussi ; la bibliothèque marche | Essai à l'écran, plafond abaissé |
| Demandes en même temps | Elles ne dépassent jamais une limite | Script SQL, test automatique |
| Limites de Google | 100 demandes et 30 000 tokens par minute, 1 000 demandes par jour | Test automatique, script SQL |
| B contre A | Personne ne lit ni ne change les usages, les siens compris | Script SQL |

## Choix techniques

- Chaque préparation commencée compte, « Réessayer » compris. Un refus ne compte pas.
- Remise à zéro à minuit, heure de Paris ; pour la limite de Google, à minuit, heure du Pacifique.
- Limites et prix : un seul fichier de configuration. Pour l'essai, on les abaisse là.

## Hors de cette fiche

Limites des questions, résumés et recherches : avec les stories qui les créent.

## References

- parent — [E03](../epic-recherche.md)
- plan commun du lot — [plan-lot-1-preparation-et-limites.md](plan-lot-1-preparation-et-limites.md)
