---
id: 6
type: story
title: "Un utilisateur ouvre et verrouille son espace avec son code"
parent: epic-comptes-et-espaces
covers: [E01-REQ-27, E01-REQ-28, E01-REQ-29, E01-REQ-30, E01-REQ-31, E01-REQ-32, E01-REQ-33, E01-REQ-34, E01-REQ-35]
invariants: [INV-5, INV-6, INV-8, INV-9, INV-24, INV-25]
okrs: [OKR-4]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/espace-personnel.html]
after: [5]
refined: true
hitl: true
risk: high
---

# Un utilisateur ouvre et verrouille son espace avec son code

## Description

Un utilisateur ouvre son espace avec son code, sur chaque appareil, et le verrouille quand il veut. Après 5 erreurs, la base bloque tous les appareils 15 minutes.

## Requirements

Les textes complets sont dans l'[epic](../epic-comptes-et-espaces.md#requirements) : E01-REQ-27, E01-REQ-28, E01-REQ-29, E01-REQ-30, E01-REQ-31, E01-REQ-32, E01-REQ-33, E01-REQ-34, E01-REQ-35.

## Invariants & Boundaries

- Binding invariants: `INV-5` (verrouillé = masqué), `INV-6` (ouverture par code), `INV-8` (blocage après 5 erreurs), `INV-9` (code oublié, message provisoire), `INV-24` (code définitif), `INV-25` (décision et minutage par le serveur)
- Hors de cette tâche : archiver l'espace d'un code oublié (1.9).
- Must not change: le code enregistré à la création.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-27, INV-6 | Bon code dans un navigateur | Espace ouvert ici, verrouillé dans le second navigateur | Deux navigateurs différents |
| E01-REQ-28 | Code faux | « Code incorrect. Il vous reste 4 essais. » ; cases vidées | Essai à l'écran |
| E01-REQ-29, INV-8 | 5 codes faux, puis rechargement | Compte à rebours de 15 minutes, dans les deux navigateurs | Essai à l'écran, script SQL |
| E01-REQ-30 | Réseau coupé pendant la vérification | « Impossible de vérifier votre code. Réessayez. » ; essais inchangés | Essai à l'écran, tests |
| E01-REQ-31 | « Verrouiller » | Contenu masqué aussitôt | Essai à l'écran |
| E01-REQ-32 | Se déconnecter, espace ouvert | L'ouverture disparaît de la base ; le code est demandé à la connexion suivante | Essai à l'écran, script SQL |
| E01-REQ-33, INV-5 | Espace verrouillé | Ni titre, ni nombre | Essai à l'écran |
| E01-REQ-34, INV-9 | « Code oublié ? » | Explication, puis retour à la saisie ; rien n'est supprimé | Essai à l'écran |
| E01-REQ-35, INV-25 | `espace_est_ouvert`, avec l'autre appareil, un autre compte, l'administrateur | Non dans les trois cas | Script SQL |
| C2, C4 | 1280, 768, 390 et 320 px ; clavier seul ; zoom à 200 % | Tout reste lisible et utilisable, sans défilement horizontal | Essai à l'écran |

Verify: Avec deux navigateurs, ouvrir dans l'un laisse l'autre verrouillé ; 5 codes faux bloquent les deux pendant 15 minutes, même après rechargement.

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
- Decision: 2026-12-24 — validé par le porteur de projet : le blocage empêche toute nouvelle ouverture ; un espace déjà ouvert avec le bon code le reste. S'il se verrouille pendant le blocage, il faut en attendre la fin.
- Decision: 2026-12-24 — validé par le porteur de projet, après la relecture : pendant une panne, l'écran dit que l'essai a peut-être été compté. E01-REQ-30 reste vraie pour une panne avant la vérification.
- L'ouverture est liée à la session de Supabase : se déconnecter la supprime automatiquement.
- Deux onglets d'un même navigateur partagent la même session, donc le même état.
