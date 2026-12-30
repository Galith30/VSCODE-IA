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

Second lot, écrit le 2026-12-27 :

| Fiche | Story |
| --- | --- |
| 5 | 2.4 — Importer un fichier TXT ou Markdown |
| 6 | 2.5 — Importer un PDF |

Premier lot du sprint 4, écrit le 2026-12-27 :

| Fiche | Story |
| --- | --- |
| 7 | 2.6 — Modifier ses documents partagés |
| 8 | 2.7 — Supprimer ses documents partagés |
| 9 | Retours d'essais — Télécharger, retrouver et remplacer plus facilement |

Second lot du sprint 4, écrit le 2026-12-28 :

| Fiche | Story |
| --- | --- |
| 10 | 2.8 — Ranger un dossier client dans son espace |
| 11 | 2.9 — Gérer ses dossiers clients sans perdre son travail |

Premier lot du sprint 5, écrit le 2026-12-29 :

| Fiche | Story |
| --- | --- |
| 12 | 2.10 — Chercher par mots exacts |
| 13 | 2.11 — Gérer tous les documents partagés |
| 14 | 2.12 — Gérer les catégories |

Second lot du sprint 5, écrit le 2026-12-29 :

| Fiche | Story |
| --- | --- |
| 15 | 2.13a — Écrire les documents et les jeux de test |
| 16 | 2.13b — Créer les comptes et charger la bibliothèque |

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
- **E02-REQ-12 — Import TXT et Markdown :** QUAND un utilisateur choisit un fichier TXT ou Markdown, l'application doit ajouter un document avec son texte lisible et garder l'original.
- **E02-REQ-13 — Titre proposé :** QUAND un fichier est lu, l'application doit remplir le titre avec le nom du fichier, et le laisser modifiable.
- **E02-REQ-14 — Fichier refusé :** SI le fichier n'est ni PDF, ni TXT, ni Markdown, ou dépasse 20 Mo, ALORS l'application doit le refuser avant l'envoi et dire pourquoi.
- **E02-REQ-15 — Import PDF :** QUAND un utilisateur choisit un PDF avec du texte, l'application doit afficher ce texte et rendre l'original avec « Télécharger le PDF ».
- **E02-REQ-16 — PDF illisible :** SI le PDF est scanné, abîmé ou protégé par un mot de passe, ALORS l'application doit le refuser avant l'envoi et dire pourquoi.
- **E02-REQ-17 — Fichier trop long :** SI le texte dépasse 500 000 caractères, ALORS l'application doit le refuser avec « Ce document est trop long. »
- **E02-REQ-18 — Modification :** QUAND l'auteur enregistre un titre, un texte, une catégorie ou des mots-clés changés, l'application doit montrer la nouvelle version à tout utilisateur connecté.
- **E02-REQ-19 — Remplacer le fichier :** QUAND l'auteur remplace le fichier d'un document, l'application doit afficher le nouveau texte, rendre le nouveau fichier et effacer l'ancien.
- **E02-REQ-20 — Modification réservée :** SI la personne n'est pas l'auteur, ALORS l'application ne doit pas montrer « Modifier », son adresse doit être introuvable, et la base doit refuser.
- **E02-REQ-21 — Quitter sans enregistrer :** SI le formulaire d'ajout ou de modification contient des changements, ALORS l'application doit demander une confirmation avant de le quitter.
- **E02-REQ-22 — Suppression :** QUAND l'auteur confirme la suppression, l'application doit retirer le document de la bibliothèque, puis effacer son fichier.
- **E02-REQ-23 — Suppression annulée :** SI l'auteur annule, ALORS l'application ne doit rien changer.
- **E02-REQ-24 — Suppression réservée :** SI la personne n'est pas l'auteur, ALORS l'application ne doit pas montrer « Supprimer », et la base doit refuser.
- **E02-REQ-25 — Ajout personnel :** QUAND un utilisateur ajoute un document « Personnel », espace ouvert, l'application doit le relier à son espace et le classer dans « Dossiers clients ».
- **E02-REQ-26 — Lecture personnelle :** La base doit rendre un document personnel, et son fichier, seulement à son auteur et seulement si son espace est ouvert dans cette session.
- **E02-REQ-27 — Espace verrouillé :** SI l'espace est verrouillé, ALORS l'application ne doit montrer ni titre ni nombre, et l'adresse d'un dossier doit demander le code à son auteur.
- **E02-REQ-28 — Dossier d'un autre :** SI la personne n'est pas l'auteur, administrateur compris, ALORS l'adresse du dossier doit être introuvable.
- **E02-REQ-29 — Choisir « Personnel » :** SI l'espace est verrouillé, ALORS l'application doit demander le code avant d'accepter ce choix.
- **E02-REQ-30 — Gestion personnelle :** QUAND l'auteur modifie, remplace ou supprime un dossier, espace ouvert, l'application doit l'enregistrer comme pour un document partagé.
- **E02-REQ-31 — Saisie protégée :** SI l'espace se verrouille pendant la saisie d'un dossier, ALORS l'application doit masquer la saisie, puis la rendre après le bon code.
- **E02-REQ-32 — Visibilité définitive :** La base doit refuser de changer la visibilité d'un document.
- **E02-REQ-33 — Recherche :** QUAND un utilisateur cherche des mots, l'application doit montrer les documents partagés qui les contiennent tous, dans le titre, les mots-clés ou le texte, avec un extrait.
- **E02-REQ-34 — Recherche en français :** La recherche doit ignorer les accents, les majuscules et la différence entre singulier et pluriel.
- **E02-REQ-35 — Recherche personnelle :** La recherche doit rendre un dossier personnel seulement à son auteur, seulement dans son espace, et seulement s'il est ouvert.
- **E02-REQ-36 — Administrateur :** La base doit permettre à l'administrateur de modifier, reclasser et supprimer tout document partagé, et d'en remplacer le fichier.
- **E02-REQ-37 — Modifié par :** QUAND un document change, la base doit noter qui l'a changé et quand, et sa page doit l'afficher.
- **E02-REQ-38 — Limite de l'administrateur :** La base doit refuser à l'administrateur tout accès aux dossiers personnels des autres et à leurs fichiers.
- **E02-REQ-39 — Administration réservée :** SI la personne n'est pas administrateur, ALORS la page doit être introuvable et la base doit refuser.
- **E02-REQ-40 — Catégories :** QUAND l'administrateur crée ou renomme une catégorie, l'application doit la montrer aussitôt dans l'ajout et dans le filtre.
- **E02-REQ-41 — Nom déjà pris :** SI le nom existe déjà, ALORS la base doit le refuser et l'application doit écrire « Cette catégorie existe déjà. »
- **E02-REQ-42 — Catégorie utilisée :** SI une catégorie contient des documents, ALORS la base doit refuser de la supprimer.
- **E02-REQ-43 — Dossiers clients :** La base doit refuser de renommer ou de supprimer « Dossiers clients », et ne doit pas en donner le nombre.
- **E02-REQ-44 — Contenu de démonstration :** QUAND le chargement est terminé, la bibliothèque doit contenir 18 documents partagés dans 5 catégories, et un dossier personnel dans l'espace de Léa et dans celui de Karim.
- **E02-REQ-45 — Chargement répété :** QUAND le chargement est relancé, la base ne doit contenir aucun doublon.
- **E02-REQ-46 — Chargement incomplet :** SI un compte ou un espace manque, ALORS le script ne doit rien écrire et doit dire quoi créer.
- **E02-REQ-47 — Nettoyage :** Le script de nettoyage doit montrer ce qu'il supprimerait, et ne rien supprimer sans confirmation. Il doit garder l'administrateur, Léa, Karim, les catégories et les réglages.
- **E02-REQ-48 — Jeux de test :** 25 questions de contrôle, 10 recherches et 5 comptes rendus doivent être écrits avec le résultat attendu.
- **E02-REQ-49 — Date de modification :** QUAND un document a été modifié, les listes doivent afficher la date de modification en plus de la date d'ajout.
