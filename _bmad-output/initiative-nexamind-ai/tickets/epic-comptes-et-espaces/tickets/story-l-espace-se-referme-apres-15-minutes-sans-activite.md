---
id: 7
type: story
title: "L'espace se referme après 15 minutes sans activité"
parent: epic-comptes-et-espaces
covers: [E01-REQ-36, E01-REQ-37, E01-REQ-38, E01-REQ-39, E01-REQ-40]
invariants: [INV-5, INV-7, INV-25]
okrs: []
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/espace-personnel.html]
after: [6]
refined: true
hitl: true
risk: high
---

# L'espace se referme après 15 minutes sans activité

## Description

Un espace oublié ouvert se verrouille tout seul, après un avertissement une minute avant.

## Requirements

Les textes complets sont dans l'[epic](../epic-comptes-et-espaces.md#requirements) : E01-REQ-36, E01-REQ-37, E01-REQ-38, E01-REQ-39, E01-REQ-40.

## Invariants & Boundaries

- Binding invariants: `INV-5` (verrouillé = masqué), `INV-7` (15 minutes), `INV-25` (minutage par le serveur)
- Hors de cette tâche : protéger un formulaire en cours de saisie (2.9).
- Must not change: seul le code rouvre un espace.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-36, INV-7 | Ne toucher à rien après l'ouverture | Avertissement à 14 minutes, verrouillage à 15 | Essai à l'écran, script SQL |
| E01-REQ-37 | Cliquer, taper ou défiler plusieurs fois | Un signal par minute au maximum ; le délai repart | Outils du navigateur (F12, Réseau) |
| E01-REQ-38 | Cliquer ou taper après l'expiration | Le code est demandé | Essai à l'écran, script SQL |
| E01-REQ-39 | « Rester ouvert », puis « Verrouiller maintenant » | 15 minutes de nouveau ; verrouillage immédiat | Essai à l'écran |
| E01-REQ-40 | Espace ouvert | L'anneau du coffre se vide, avec les minutes restantes | Essai à l'écran |
| C2, C4 | 1280, 768, 390 et 320 px ; clavier seul ; zoom à 200 % | Tout reste lisible et utilisable, sans défilement horizontal | Essai à l'écran |

Verify: Sans toucher l'écran, l'avertissement arrive à 14 minutes et le verrouillage à 15 ; avec « Rester ouvert », le délai repart.

## References

- parent — _bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/epic-comptes-et-espaces.md
- design — docs/DESIGN.md#components
- design — docs/EXPERIENCE.md#écran-6--bibliothèque--mon-espace-personnel
- design — docs/EXPERIENCE.md#navigation
- design — docs/maquettes/espace-personnel.html
- architecture — docs/ARCHITECTURE.md (AD-2 à AD-5)

## Notes

- Decision: 2026-12-24 — demandé par le porteur de projet : la clé `service_role` n'est pas utilisée. Des fonctions de la base font le travail avec la session de l'utilisateur (docs/ARCHITECTURE.md, AD-4 et AD-5).
- Decision: 2026-12-24 — demandé par le porteur de projet : enchaîner les stories 1.4 à 1.7 sans attendre une validation entre deux. Cette fiche est écrite juste avant la construction ; elle est validée par le porteur de projet le même jour, après ses essais.
- Le signal part au plus une fois par minute : un clic fait moins d'une minute après le précédent signal ne le renouvelle pas. L'espace peut donc se fermer jusqu'à une minute plus tôt que 15 minutes après le tout dernier clic, jamais plus tard.
