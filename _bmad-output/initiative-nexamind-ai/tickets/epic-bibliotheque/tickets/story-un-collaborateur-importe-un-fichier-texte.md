---
id: 5
type: story
title: "2.4 — Importer un fichier TXT ou Markdown"
parent: epic-bibliotheque
covers: [E02-REQ-12, E02-REQ-13, E02-REQ-14]
invariants: [INV-21]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [1]
refined: true
hitl: true
risk: high
---

# 2.4 — Importer un fichier TXT ou Markdown

## Description

Dans « Ajouter un document », on choisit « Importer un fichier » ou « Coller un texte ». Le navigateur lit le fichier, puis le texte et l'original sont enregistrés. Le porteur de projet lance la migration 0007, commune aux deux fiches.

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Fichier TXT ou Markdown | Le document s'ouvre avec le texte lisible, accents compris | Essai à l'écran, test automatique |
| Titre | Rempli avec le nom du fichier, modifiable ; un titre déjà tapé n'est pas remplacé | Essai à l'écran, test automatique |
| Fichier Word, même renommé en `.txt` | « Ce format n'est pas accepté. Choisissez un fichier PDF, TXT ou Markdown. » | Essai à l'écran, test automatique |
| Plus de 20 Mo | « Ce fichier dépasse 20 Mo. », avant l'envoi | Essai à l'écran, test automatique |
| Fichier vide, aucun fichier, plusieurs fichiers | Refus, avec la raison | Test automatique |
| Souris, glisser-déposer, clavier | Les trois marchent | Essai à l'écran de l'IA |
| B dépose chez A, ou change, remplace, supprime un fichier de A | Refus ; rien n'a changé chez A | Script SQL, B contre A |
| Fichier sans document | Lisible par personne | Script SQL |

## Hors de cette fiche

Remplacer (2.6), supprimer (2.7), fichier personnel (2.8). Le Markdown est affiché tel quel, avec ses signes `#` et `*`. L'envoi direct du navigateur à Supabase : séquence 12.

## References

- parent — [E02](../epic-bibliotheque.md), critères dans [epics.md](../../../../../docs/epics.md#sprint-3)
- plan commun du lot — [plan-lot-2-fichiers.md](plan-lot-2-fichiers.md)
