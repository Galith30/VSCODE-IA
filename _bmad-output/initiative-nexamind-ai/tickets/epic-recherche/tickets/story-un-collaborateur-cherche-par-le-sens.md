---
id: 5
type: story
title: "4.4 — Chercher par le sens"
parent: epic-recherche
covers: [E03-REQ-16, E03-REQ-17, E03-REQ-18, E03-REQ-19, E03-REQ-20]
invariants: [INV-3, INV-15, INV-22, INV-25, INV-26, INV-33, INV-34]
okrs: [OKR-1, OKR-4]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [1, 3, 4]
refined: true
hitl: true
risk: high
---

# 4.4 — Chercher par le sens

## Description

La bibliothèque et l'espace personnel cherchent par le sens, chacun de son côté. Si l'IA ne peut pas servir, la recherche par mots exacts prend le relais.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| 10 recherches de test | Le bon document dans les 3 premiers, au moins 8 fois sur 10 | Script de mesure, puis essai à l'écran |
| Seuil de ressemblance | Un document trop éloigné n'est pas montré. Une seule ligne à régler | Script de mesure, script SQL |
| Mots exacts | Les documents qui contiennent tous les mots, et que le sens n'a pas trouvés, viennent ensuite | Test automatique, script SQL |
| Extrait et filtres | Chaque résultat montre l'extrait le plus proche ; les filtres marchent | Essai à l'écran, script SQL |
| IA coupée, ou 100 recherches dans la journée | Résultats par mots exacts, avec un message | Essai à l'écran, test automatique |
| Questions pièges | Aucun dossier personnel d'une autre personne n'apparaît. Un document partagé peut apparaître | Essai à l'écran, script SQL |
| Espace verrouillé | Les mots cherchés dans l'espace ne partent pas chez Google | Test automatique, script SQL |
| Document supprimé | Il n'apparaît plus | Essai à l'écran, script SQL |

## Choix du porteur de projet, 2026-12-30

- La recherche de l'administration reste par mots exacts.
- Le seuil est réglé après une mesure avec le vrai Gemini, que le porteur de projet lance lui-même.
- « facturer un freelance » remplace la recherche de test n° 10.

## Limite connue

Aucun seuil n'est parfait : une recherche proche d'un sujet, comme « mutuelle », peut montrer un document des ressources humaines.

## Hors de cette fiche

L'assistant (4.5a), et les liens vers lui depuis la recherche.

## References

- parent — [E03](../epic-recherche.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-6)
- recherches et questions pièges — [jeux-de-test.md](../../../../../docs/demonstration/jeux-de-test.md)
- plan commun du lot — [plan-lot-2-documents-presents-et-recherche.md](plan-lot-2-documents-presents-et-recherche.md)
