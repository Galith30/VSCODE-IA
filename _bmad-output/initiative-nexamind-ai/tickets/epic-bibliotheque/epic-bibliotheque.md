---
type: epic
title: "E02 — Bibliothèque de contenus"
parent: initiative-nexamind-ai
covers: [CAP-3, CAP-4, CAP-7, CAP-11, CAP-12]
okrs: [OKR-4]
invariants: [INV-2, INV-3, INV-4, INV-10, INV-11, INV-12, INV-21, INV-31, INV-32]
sources:
  - docs/epics.md
  - docs/EXPERIENCE.md
  - docs/ARCHITECTURE.md
companions:
  - docs/EXPERIENCE.md
  - docs/DESIGN.md
  - docs/ARCHITECTURE.md
after: []
refined: false
risk: high
---

# E02 — Bibliothèque de contenus

## Description

Les documents sont ajoutés, classés, cherchés et protégés, sans aucune IA. Les stories et leurs critères sont dans [epics.md](../../../../docs/epics.md#epic-2--bibliothèque-e02) : ce fichier ne les recopie pas.

## Découpage

Les fiches sont écrites au début de chaque lot de travail. Premier lot, écrit le 2026-12-26 :

| Fiche | Story |
| --- | --- |
| 1 | 2.1a — Ajouter un texte partagé et lire sa page |
| 2 | 2.1b — Voir la liste des documents partagés |
| 3 | 2.2 — Classer et filtrer les documents |
| 4 | 2.3 — Lire un document sans quitter la liste |

Les stories 2.4 et 2.5 (fichiers) formeront le second lot du sprint 3.

## Requirements

- **E02-REQ-01 — Ajout d'un texte :** QUAND un utilisateur envoie un titre, un texte et une catégorie, l'application doit enregistrer le document et ouvrir sa page, avec son nom et la date.
- **E02-REQ-02 — Ajout refusé :** SI le texte est vide ou la catégorie absente, ALORS l'application doit refuser l'ajout et écrire la raison sous le champ.
- **E02-REQ-03 — Catégorie réservée :** La base doit refuser la catégorie « Dossiers clients » à un document partagé.
- **E02-REQ-04 — Liste partagée :** QUAND un document partagé vient d'être ajouté, la bibliothèque de tout utilisateur connecté doit le montrer en moins de 10 secondes, avec le badge « Partagé ».
- **E02-REQ-05 — Filtres :** L'application doit filtrer la liste par catégorie et par « Mes documents seulement ».
- **E02-REQ-06 — Mots-clés :** L'application doit accepter 5 mots-clés par document au maximum.
- **E02-REQ-07 — Filtre sans résultat :** SI aucun document ne correspond, ALORS l'application doit l'écrire et proposer « Effacer les filtres ».
- **E02-REQ-08 — Liste longue :** L'application doit montrer 20 documents, puis les suivants avec « Afficher plus ».
- **E02-REQ-09 — Volet de lecture :** QUAND l'utilisateur clique sur un titre de la liste, l'application doit ouvrir un volet avec le titre, l'auteur, la date et le texte complet.
- **E02-REQ-10 — Retour à la liste :** QUAND l'utilisateur ferme le volet, l'application doit le ramener au même endroit de la liste.
- **E02-REQ-11 — Volet en erreur :** SI le document ne se charge pas, ALORS le volet doit afficher une erreur et « Réessayer ».
