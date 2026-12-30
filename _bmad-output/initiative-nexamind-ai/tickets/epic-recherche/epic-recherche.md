---
type: epic
title: "E03 — Recherche intelligente"
parent: initiative-nexamind-ai
covers: [CAP-6, CAP-7]
okrs: [OKR-1, OKR-4, OKR-5]
invariants: [INV-3, INV-22, INV-25, INV-26, INV-33, INV-34]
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

# E03 — Recherche intelligente

## Description

Les documents sont préparés pour l'IA, puis cherchés par le sens, à un coût limité et sans fuite. Les critères sont dans [epics.md](../../../../docs/epics.md#epic-4--ia-e03--e04) : ce fichier ne les recopie pas.

## Découpage

Premier lot du sprint 6, écrit le 2026-12-30. La 4.1 est coupée en deux, sans retirer de critère :

| Fiche | Story |
| --- | --- |
| 1 | 4.1a — Préparer un nouveau document |
| 2 | 4.1b — Préparer à nouveau un document modifié ou en erreur |
| 3 | 4.2 — Limiter le coût de l'IA |

Second lot, écrit le 2026-12-30 :

| Fiche | Story |
| --- | --- |
| 4 | 4.3 — Préparer les documents déjà présents |
| 5 | 4.4 — Chercher par le sens |

## Requirements

- **E03-REQ-01 — Préparation :** QUAND un document est ajouté, l'application doit le montrer « En préparation », puis « Prêt » en moins d'une minute, sans recharger la page.
- **E03-REQ-02 — Lisible :** PENDANT la préparation ou après un échec, le document doit rester lisible.
- **E03-REQ-03 — Passages protégés :** La base doit rendre un passage seulement à une personne qui peut lire son document ; pour un dossier personnel, à son auteur seul, espace ouvert.
- **E03-REQ-04 — Écriture réservée :** La base doit refuser à tout utilisateur d'écrire, changer ou effacer un passage, un statut ou un usage.
- **E03-REQ-05 — Texte modifié :** QUAND le texte change, la base doit retirer les anciens passages dans la même opération, et l'application doit préparer le nouveau texte.
- **E03-REQ-06 — Version :** SI le texte a changé pendant une préparation, ALORS la base doit refuser les passages de l'ancienne version.
- **E03-REQ-07 — Erreur :** SI la préparation échoue, ALORS l'application doit afficher « Erreur », la raison et « Réessayer ».
- **E03-REQ-08 — Relance réservée :** La base doit refuser de relancer la préparation à une personne qui ne peut pas modifier le document, et celle d'un dossier dont l'espace est verrouillé.
- **E03-REQ-09 — Limite par personne :** SI une personne a déjà lancé 30 préparations dans la journée, ALORS le document doit être enregistré et l'application doit écrire que la limite du jour est atteinte.
- **E03-REQ-10 — Plafond commun :** SI le coût du jour atteindrait 1 $, ALORS aucun appel ne doit partir, pour aucun compte.
- **E03-REQ-11 — Limites de Google :** L'application doit rester sous les limites par minute et par jour du projet Gemini, et attendre son tour.
- **E03-REQ-12 — Trop de demandes :** SI Google répond « trop de demandes », ALORS l'application doit attendre et réessayer 3 fois au maximum, puis afficher « Erreur » et « Réessayer ».
- **E03-REQ-13 — Jamais préparé :** QUAND un document lisible n'a jamais été préparé, l'application doit afficher « À préparer », sans rouge, et « Réessayer » à qui peut le modifier.
- **E03-REQ-14 — Préparation groupée :** QUAND l'administrateur lance la préparation groupée, l'application doit préparer un par un les documents partagés qui en ont besoin, montrer l'avancement, et s'arrêter avec la raison à la première limite ou panne.
- **E03-REQ-15 — Filtre par statut :** L'administration doit filtrer les documents partagés par statut, sans montrer ni compter un dossier personnel.
- **E03-REQ-16 — Recherche par le sens :** QUAND une personne cherche dans une portée, l'application doit rendre les documents au-dessus du seuil, du plus proche au moins proche, puis ceux qui contiennent tous les mots.
- **E03-REQ-17 — Recherche sans fuite :** La base doit comparer la recherche aux seuls passages que la personne peut lire.
- **E03-REQ-18 — Secours :** SI l'IA ne répond pas ou si une limite est atteinte, ALORS l'application doit chercher par mots exacts et le dire.
- **E03-REQ-19 — Mots personnels :** SI l'espace n'est pas ouvert, ALORS les mots cherchés dans l'espace ne doivent pas être envoyés à l'IA.
- **E03-REQ-20 — Limite de recherches :** Une personne doit pouvoir faire 100 recherches par le sens par jour ; changer de filtre avec les mêmes mots ne doit pas en compter une autre.
