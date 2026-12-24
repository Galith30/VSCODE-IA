---
id: 5
type: story
title: "Un utilisateur crée son espace personnel"
parent: epic-comptes-et-espaces
covers: [E01-REQ-22, E01-REQ-23, E01-REQ-24, E01-REQ-25, E01-REQ-26]
invariants: [INV-12, INV-21, INV-22, INV-23, INV-24]
okrs: [OKR-4]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/espace-personnel.html]
after: [4]
refined: true
hitl: true
risk: high
---

# Un utilisateur crée son espace personnel

## Description

Un utilisateur choisit un code à 6 chiffres définitif et obtient son espace ouvert et vide. Le porteur de projet lance la migration et ajoute le secret du serveur dans `.env.local`.

## Requirements

Les textes complets sont dans l'[epic](../epic-comptes-et-espaces.md#requirements) : E01-REQ-22, E01-REQ-23, E01-REQ-24, E01-REQ-25, E01-REQ-26.

## Invariants & Boundaries

- Binding invariants: `INV-12` (hors de portée de l'administrateur), `INV-21` (règles dans la base), `INV-22` (secret côté serveur), `INV-23` (code illisible), `INV-24` (code définitif)
- Hors de cette tâche : ajouter un dossier client (2.8), archiver un espace (1.9).
- Must not change: les profils et leurs droits.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-22 | Deux codes identiques, case cochée | Espace ouvert et vide ; le coffre du menu passe à « Espace perso ouvert » | Essai à l'écran |
| E01-REQ-22 | Codes incomplets, ou case non cochée | Bouton inactif, avec la raison écrite dessous | Essai à l'écran |
| E01-REQ-23 | Deux codes différents | « Les deux codes ne sont pas identiques. » ; rien n'est créé | Essai à l'écran |
| E01-REQ-24, INV-23 | Lire la ligne créée dans Supabase | Une empreinte `$2a$10$…`, jamais le code | Table Editor, script SQL |
| E01-REQ-25, INV-24 | Chercher à changer le code ; créer une seconde fois | Aucun écran ne le propose ; la base garde le premier code | Essai à l'écran, script SQL |
| E01-REQ-26, INV-12, OKR-4 | Second compte et administrateur, à l'écran puis dans la base | Rien de cet espace ; refus de la base | Essai à l'écran, script SQL |
| INV-21 | Droits des deux nouvelles tables | RLS active ; aucun droit pour `anon`, `authenticated` et `service_role` | Script SQL |
| C2, C4 | 1280, 768, 390 et 320 px ; clavier seul ; zoom à 200 % | Tout reste lisible et utilisable, sans défilement horizontal | Essai à l'écran |

Verify: L'espace se crée avec deux codes identiques ; un second compte et l'administrateur, qui interrogent la base directement, n'en voient rien.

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
- Decision: 2026-12-24 — validé par le porteur de projet, après la relecture : si l'espace existe déjà, `creer_espace` répond toujours `existe_deja` (migration 0004). Elle ne compare pas les codes, n'ouvre pas l'espace, et l'écran rappelle que le premier code reste le bon.
- Le secret `SECRET_CODES_ESPACE` est créé par le porteur de projet. S'il change, tous les codes existants deviennent inutilisables.
