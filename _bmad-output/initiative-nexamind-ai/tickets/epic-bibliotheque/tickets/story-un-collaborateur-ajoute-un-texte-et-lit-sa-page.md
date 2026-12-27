---
id: 1
type: story
title: "2.1a — Ajouter un texte partagé et lire sa page"
parent: epic-bibliotheque
covers: [E02-REQ-01, E02-REQ-02, E02-REQ-03]
invariants: [INV-2, INV-21, INV-31]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: []
refined: true
hitl: true
risk: high
---

# 2.1a — Ajouter un texte partagé et lire sa page

## Description

Un collaborateur colle un texte, choisit une catégorie, et le document s'ouvre sur sa propre page. Le porteur de projet lance la migration 0006, commune aux quatre fiches.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Titre, texte et catégorie remplis | Le document s'ouvre à `/documents/{id}`, avec mon nom et la date ; message « Document ajouté. » | Essai à l'écran |
| Texte vide, ou sans catégorie | Refus, avec la raison sous le champ ; ma saisie est gardée | Essai à l'écran, test automatique |
| Texte de plus de 500 000 caractères | « Ce document est trop long. Découpez-le en plusieurs documents. » | Test automatique, script SQL |
| Catégorie « Dossiers clients » | Absente de la liste ; refusée par la base même sans passer par l'écran | Essai à l'écran, script SQL |
| B se fait passer pour A, ou change le document de A | Refus de la base ; rien n'a changé chez A | Script SQL, B contre A |
| Adresse inconnue | La même page introuvable que pour une adresse interdite | Essai à l'écran |

## Hors de cette fiche

Fichiers (2.4, 2.5), modifier (2.6), supprimer (2.7), document personnel (2.8), résumé et statut (IA). Tant que la 2.8 n'est pas faite, la base refuse tout document personnel.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-3)
- plan commun du lot — [plan-lot-1-bibliotheque.md](plan-lot-1-bibliotheque.md)

## Notes

- Decision: 2026-12-27 — fiche et textes validés par le porteur de projet, après ses essais réussis avec le vrai projet Supabase.
