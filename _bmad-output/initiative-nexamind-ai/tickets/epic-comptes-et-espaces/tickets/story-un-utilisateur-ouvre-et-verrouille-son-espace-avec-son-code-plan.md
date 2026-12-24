---
title: "Un utilisateur ouvre et verrouille son espace avec son code"
type: feature
ticket: 6
created: '2026-12-24'
status: built
baseline_revision: 'e79a4e16fb138012e00aba1e9b8ea9a712458967'
route: full
route_source: auto
risk: high
review: none
review_source: auto
lenses_ran: []
review_loop_iteration: 0
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-27, E01-REQ-28, E01-REQ-29, E01-REQ-30, E01-REQ-31, E01-REQ-32, E01-REQ-33, E01-REQ-34, E01-REQ-35, INV-5, INV-6, INV-8, INV-9, INV-24, INV-25, OKR-4

**Problem:** Un espace créé doit rester masqué tant que son propriétaire n'a pas saisi son code.

**Approach:** La base compte les essais en une seule opération et note l'ouverture pour la session. Un état commun relie le coffre, la page et les fenêtres.

## Boundaries & Constraints

**Always:** INV-5, INV-6, INV-8, INV-9, INV-24, INV-25. Les cas à vérifier sont ceux du tableau « Verification » de la [fiche](story-un-utilisateur-ouvre-et-verrouille-son-espace-avec-son-code.md).

**Never:** changer un code ; archiver (1.9) ; compter une panne comme un essai ; donner un titre ou un nombre quand l'espace est verrouillé.

</frozen-after-approval>

## Tasks & Acceptance

**Execution:**
- [x] `src/components/espace/contexte-espace.tsx` -- état commun, onglets reliés
- [x] `src/components/espace/coffre.tsx`, `src/components/cadre-application.tsx` -- coffre du menu, état dans la barre du téléphone
- [x] `src/components/espace/fenetre-code.tsx`, `fenetres-espace.tsx`, `src/components/fenetre.tsx` -- saisie du code, blocage, code oublié
- [x] `src/components/bouton-deconnexion.tsx` -- prévenir les autres onglets

**Acceptance Criteria:** ceux de la fiche.

## Implementation Notes

- « Verrouiller » masque l'espace avant la réponse du serveur. Si le serveur ne répond pas, l'écran le dit et montre à nouveau l'espace ouvert, car il l'est encore.
- Après une déconnexion, les autres onglets du même navigateur retournent aussi à la connexion.
- Essais à l'écran sur la version construite, avec un faux Supabase local et des comptes inventés : 31 essais réussis sur 31, communs aux tâches 5 à 7.
- Essais du porteur de projet avec le vrai projet Supabase, le 24 décembre : tous réussis. Story validée.

## Review Triage Log

Pas de revue par un relecteur indépendant : les relecteurs BMAD sont des assistants séparés, à lancer seulement si le porteur de projet le demande. L'IA a relu elle-même son travail.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
