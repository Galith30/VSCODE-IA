---
type: epic
title: "E04 — Assistant IA"
parent: initiative-nexamind-ai
covers: [CAP-5, CAP-8, CAP-9, CAP-10]
okrs: [OKR-1, OKR-2, OKR-3, OKR-4, OKR-5, OKR-6]
invariants: [INV-14, INV-15, INV-17, INV-18, INV-19, INV-27, INV-32, INV-34]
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

# E04 — Assistant IA

## Description

L'assistant répond avec les documents autorisés, cite ses sources et dit quand il ne sait pas. Les critères sont dans [epics.md](../../../../docs/epics.md#sprint-7) : ce fichier ne les recopie pas.

## Découpage

Premier lot du sprint 7, terminé et validé le 2027-01-01. La 4.5a est coupée en deux, sans retirer de critère :

| Fiche | Story |
| --- | --- |
| 1 | 4.5a-1 — Obtenir une réponse avec ses sources |
| 2 | 4.5a-2 — Ne rien inventer, n'obéir à aucun document |
| 3 | 4.5b — Voir la réponse s'écrire |

Lot suivant : 4.6 et 4.7.

## Requirements

- **E04-REQ-01 — Réponse sourcée :** QUAND des passages partagés répondent à la question, l'application doit afficher la réponse et les documents utilisés, 8 au maximum, avec « 🌐 Partagé ».
- **E04-REQ-02 — Partagés seulement :** Dans ce lot, l'application doit chercher seulement dans les documents partagés, même si l'espace personnel est ouvert.
- **E04-REQ-03 — Question trop longue :** SI la question dépasse 2 000 caractères, ALORS l'application doit la refuser et garder le texte.
- **E04-REQ-04 — Copier :** QUAND la personne clique sur « Copier la réponse », l'application doit copier le texte de la réponse.
- **E04-REQ-05 — Conversations privées :** La base doit réserver une conversation, ses messages et ses sources à leur auteur, administrateur compris.
- **E04-REQ-06 — Limites :** SI la personne a reçu 30 réponses dans la journée, ou si le plafond commun de 1 $ serait dépassé, ALORS aucun appel ne doit partir, et la question est conservée. Une panne ne compte pas dans les 30.
- **E04-REQ-07 — Limites de Google :** L'application doit rester sous 15 demandes par minute et 500 par jour pour la rédaction.
- **E04-REQ-08 — Aveu :** SI aucun passage ne répond vraiment à la question, ALORS l'application doit écrire « Je n'ai pas trouvé cette information », sans source.
- **E04-REQ-09 — Source vérifiée :** L'application ne doit jamais afficher une réponse sans source vérifiée ; si Gemini ne suit pas le format, elle écrit l'aveu ou un message d'erreur.
- **E04-REQ-10 — Consigne cachée :** L'application doit envoyer les passages comme des données ; une consigne écrite dans un document n'est pas suivie.
- **E04-REQ-11 — Attente :** PENDANT la recherche, l'application doit allumer les points de la constellation un par un, sauf si les animations sont réduites.
- **E04-REQ-12 — Au fil de l'eau :** QUAND l'IA a dit que les documents répondent et que ses sources sont vérifiées, l'application doit écrire le texte progressivement, puis afficher les sources. Un début de réponse n'est jamais remplacé par l'aveu.
