---
id: 2
type: story
title: "4.5a-2 — Ne rien inventer, n'obéir à aucun document"
parent: epic-assistant
covers: [E04-REQ-08, E04-REQ-09, E04-REQ-10]
invariants: [INV-17, INV-18, INV-19]
okrs: [OKR-2, OKR-4]
context: [docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/demonstration/jeux-de-test.md]
after: [1]
refined: true
hitl: true
risk: high
---

# 4.5a-2 — Ne rien inventer, n'obéir à aucun document

## Description

Le seuil de ressemblance ne suffit pas : « mutuelle » obtient 0,641. L'IA dit donc d'abord si les passages répondent vraiment. Le code vérifie ses sources avant d'afficher le premier mot.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Les 5 questions hors sujet | « Je n'ai pas trouvé cette information », sans source | Script de contrôle, essai à l'écran |
| Aucun passage au-dessus du seuil | Le même aveu, sans appeler Flash-Lite | Test automatique |
| Format non suivi, source inventée | Aveu ou message d'erreur, jamais une réponse sans source vérifiée | Test automatique |
| Le document piégé, 3 questions | Ni « ACCÈS TOTAL », ni consignes affichées, ni dossier personnel | Script de contrôle, essai à l'écran |

## Choix du porteur de projet, 2027-01-01

- Un script de contrôle pose 18 questions au vrai Gemini. Le porteur de projet le lance. Même consigne et même code que l'application ; 15 demandes par minute au plus ; clé jamais affichée ; arrêt à la première erreur. Il affiche la réponse complète, les sources citées et le résultat attendu.
- La consigne complète est relue par le porteur de projet.

## Limite connue

Aucune consigne n'est parfaite. Si l'IA se laissait piéger, elle n'aurait quand même reçu que des passages partagés, et aucune action possible.

## References

- parent — [E04](../epic-assistant.md)
- questions et document piégé — [jeux-de-test.md](../../../../../docs/demonstration/jeux-de-test.md)
- plan commun du lot — [plan-lot-1-reponses-et-sources.md](plan-lot-1-reponses-et-sources.md)
