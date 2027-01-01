---
id: 1
type: story
title: "4.5a-1 — Obtenir une réponse avec ses sources"
parent: epic-assistant
covers: [E04-REQ-01, E04-REQ-02, E04-REQ-03, E04-REQ-04, E04-REQ-05, E04-REQ-06, E04-REQ-07]
invariants: [INV-14, INV-15, INV-17, INV-19, INV-32, INV-34]
okrs: [OKR-1]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: []
refined: true
hitl: true
risk: high
---

# 4.5a-1 — Obtenir une réponse avec ses sources

## Description

La page « Assistant IA » répond à une question avec les documents partagés, et montre ceux qu'elle a utilisés.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| « Comment facture-t-on un client indépendant ? » | Réponse complète, qui cite la procédure de facturation | Script de contrôle, essai à l'écran |
| Sources | Seulement les documents utilisés, 8 au maximum, vrais, avec « 🌐 Partagé » | Test automatique, essai à l'écran |
| Plus de 2 000 caractères | Refusée, texte conservé | Test automatique, essai à l'écran |
| « Copier la réponse » | Copie le texte | Test automatique, essai à l'écran |
| B contre A, et administrateur contre A | Ni lire, ni modifier, ni supprimer, ni ajouter | Script SQL |
| 30 questions par personne, 1 $ par jour pour tous | Aucun appel ne part ; message simple, question conservée | Script SQL, test automatique |
| Document supprimé | L'extrait gardé dans les conversations est effacé | Script SQL |

## Choix du porteur de projet, 2027-01-01

- La conversation est écrite avec la session de la personne. La clé secrète compte seulement le coût.
- Chaque question ouvre une nouvelle conversation et remplace la précédente à l'écran.
- Toute réponse compte dans les 30, même l'aveu, et même coupée après un début de texte. Une panne sans aucun texte ne compte pas.
- Minute de Google pleine : « L'assistant reçoit beaucoup de questions en ce moment. Votre question est conservée. Réessayez dans une minute. »

## Hors de cette fiche

Clic sur une source, ligne de preuve, « À lire aussi » (4.6) ; « Arrêter », écrans complets des limites et de la panne (4.7) ; historique et questions de suite (4.8) ; dossiers personnels (4.9). Les tables sont prêtes pour eux.

## References

- parent — [E04](../epic-assistant.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-7)
- plan commun du lot — [plan-lot-1-reponses-et-sources.md](plan-lot-1-reponses-et-sources.md)
