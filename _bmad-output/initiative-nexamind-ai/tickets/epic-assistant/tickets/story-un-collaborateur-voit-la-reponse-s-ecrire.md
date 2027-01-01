---
id: 3
type: story
title: "4.5b — Voir la réponse s'écrire"
parent: epic-assistant
covers: [E04-REQ-11, E04-REQ-12]
invariants: [INV-18, INV-19]
okrs: [OKR-3]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [1, 2]
refined: true
hitl: true
risk: medium
---

# 4.5b — Voir la réponse s'écrire

## Description

La constellation s'allume pendant la recherche, puis le texte s'écrit, puis les sources s'affichent.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Recherche | Points allumés un par un, « Je cherche dans les documents… » | Essai à l'écran |
| Écriture | Texte progressif, puis sources à la fin | Test automatique, essai à l'écran |
| Animations réduites | Constellation immobile | Test automatique, essai à l'écran |
| Hors sujet | L'aveu directement, sans source | Test automatique, essai à l'écran |

## Choix du porteur de projet, 2027-01-01

Le texte commence seulement quand l'IA a dit que les documents répondent. Un début de réponse n'est jamais remplacé par « Je n'ai pas trouvé ».

## References

- parent — [E04](../epic-assistant.md)
- plan commun du lot — [plan-lot-1-reponses-et-sources.md](plan-lot-1-reponses-et-sources.md)
