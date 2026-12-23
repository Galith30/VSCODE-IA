---
type: initiative
title: "NexaMind AI"
okrs: [OKR-1, OKR-2, OKR-3, OKR-4, OKR-5, OKR-6]
sources:
  - _bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md
companions:
  - _bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md
  - docs/ARCHITECTURE.md
  - docs/EXPERIENCE.md
  - docs/DESIGN.md
  - docs/epics.md
risk: high
---

# NexaMind AI

## Description

Le MVP décrit dans le PRD v1.13, construit en cinq lots, dans l'ordre E01, E02, E05, E03, E04. Les stories et les sprints sont dans docs/epics.md. Le PRD reste la référence pour les objectifs, les règles métier et le hors-périmètre ; ils ne sont pas recopiés ici.

## Outcome

Un collaborateur de NexaWorks obtient une réponse fiable et sourcée, sans aucune fuite de données personnelles (OKR-1 à OKR-6 du PRD).

## Capabilities

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 | Compte sécurisé | E01 | OKR-6 |
| CAP-2 | Espace personnel protégé | E01 | OKR-4 |
| CAP-3 | Ajout de contenus | E02 | OKR-5 |
| CAP-4 | Organisation et gestion | E02 | — |
| CAP-5 | Résumé automatique | E04 | — |
| CAP-6 | Préparation pour l'IA | E03 | OKR-1, OKR-5 |
| CAP-7 | Recherche sémantique | E02 (mots exacts), E03 (sens) | OKR-1, OKR-4 |
| CAP-8 | Assistant RAG | E04 | OKR-1, OKR-2, OKR-3, OKR-4 |
| CAP-9 | Historique | E04 | OKR-6 |
| CAP-10 | Tableau de bord | E05 (sans IA), E04 (question et conversations) | OKR-6 |
| CAP-11 | Contenu de démonstration | E02 | OKR-1, OKR-4 |
| CAP-12 | Administration | E01, E02 | — |

## Done when

- Les trois jeux de questions atteignent au moins le niveau « objectif », avec 0 fuite (OKR-1, OKR-2, OKR-4).
- Le critère « Fini quand » de chaque lot du PRD est vérifié.

## Boundaries

- Non-goal: tout ce que le PRD classe en « Plus tard (V2) » ou « Jamais ».

## References

- prd — _bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md, sections Règles métier, Fonctionnalités et Découpage en lots
- architecture — docs/ARCHITECTURE.md
- design — docs/EXPERIENCE.md et docs/DESIGN.md
- découpage — docs/epics.md

## Notes

- Decision: 2026-12-22 — validé par le porteur de projet : l'IA est construite en dernier ; à la fin d'E05, l'application fonctionne sans IA.
- Decision: 2026-12-22 — validé par le porteur de projet : application terminée et testée le 25 janvier 2027, soutenance au plus tard le 1er février. Assoupli le 2026-12-23 : ces dates sont des repères.
- Decision: 2026-12-23 — demandé par le porteur de projet (règles de sa formation) : IA à la séquence 9, mise en ligne à la séquence 12. La story 2.14 passe donc à la fin d'E04, au sprint 10, avec son numéro.
- Decision: 2026-12-23 — demandé par le porteur de projet : les séquences 9 et 12 n'ont pas de date imposée, il les suit à son rythme. Son formateur accorde plus de temps si besoin. Les dates du plan sont des repères : la qualité passe avant.
- Decision: 2026-12-22 — E03 et E04 forment l'epic 4 de docs/epics.md et gardent deux dossiers de tickets, pour conserver les codes du PRD.
