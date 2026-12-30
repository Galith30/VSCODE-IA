---
id: 1
type: story
title: "4.1a — Préparer un nouveau document"
parent: epic-recherche
covers: [E03-REQ-01, E03-REQ-02, E03-REQ-03, E03-REQ-04]
invariants: [INV-22, INV-25]
okrs: [OKR-5]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: []
refined: true
hitl: true
risk: high
---

# 4.1a — Préparer un nouveau document

## Description

Après l'ajout, le serveur découpe le texte en passages, demande à Gemini le vecteur de chacun, puis les range dans la base. L'écran suit l'avancement.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Ajout | « En préparation », puis « Prêt » en moins d'une minute, sans recharger | Essai à l'écran, test automatique |
| Lecture | Le texte se lit pendant la préparation | Essai à l'écran |
| B contre A | B, son espace ouvert, ne lit, ne modifie et ne supprime aucun passage d'un dossier de A ; l'administrateur non plus | Script SQL |
| A verrouillé | A ne lit pas ses propres passages | Script SQL |
| Clés | Gemini et Supabase : jamais dans le navigateur, le code ou les journaux | Test automatique, recherche dans la version construite |

## Limite connue

Avec l'offre gratuite (30 000 tokens par minute), un texte de plus de 80 000 caractères environ (30 pages) dépasse une minute ; le plus long texte permis prend 5 à 7 minutes. Il reste « En préparation » pendant ce temps.

## Hors de cette fiche

Documents déjà présents (4.3), recherche par le sens (4.4), résumé (4.10).

## References

- parent — [E03](../epic-recherche.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-6)
- plan commun du lot — [plan-lot-1-preparation-et-limites.md](plan-lot-1-preparation-et-limites.md)
