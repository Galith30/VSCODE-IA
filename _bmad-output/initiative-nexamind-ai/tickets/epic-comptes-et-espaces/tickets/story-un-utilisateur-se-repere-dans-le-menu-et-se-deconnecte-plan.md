---
title: 'Un utilisateur se repère dans le menu et se déconnecte'
type: feature
ticket: 3
created: '2026-12-23'
status: built
baseline_revision: '513b097563136dccd23e917bb3c9a7ac55f977c5'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick, edge-case-hunter]
review_loop_iteration: 0
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/tableau-de-bord.html]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-13, E01-REQ-14, E01-REQ-15, E01-REQ-16, E01-REQ-17, INV-1

**Problem:** L'application n'a ni menu, ni déconnexion, ni page introuvable.

**Approach:** Un cadre commun aux pages protégées, avec un menu fixe ou en volet selon la largeur, et une déconnexion de l'appareil utilisé.

## Boundaries & Constraints

**Always:** INV-1. Les cas à vérifier sont ceux du tableau « Verification » de la [fiche](story-un-utilisateur-se-repere-dans-le-menu-et-se-deconnecte.md).

**Never:** montrer un lien vers une page absente ; ajouter « Administration » (1.4) ou le coffre (1.5 à 1.7).

</frozen-after-approval>

## Tasks & Acceptance

**Execution:**
- [x] `src/components/cadre-application.tsx` -- menu, volet, lien « Aller au contenu »
- [x] `src/components/bouton-deconnexion.tsx`, `src/app/(application)/actions.ts` -- déconnexion
- [x] `src/app/(application)/[...inconnu]/page.tsx`, `not-found.tsx` -- page introuvable avec le menu

**Acceptance Criteria:** ceux de la fiche.

## Implementation Notes

- `auth.signOut({ scope: "local" })` efface les cookies avant de contacter Supabase : réseau coupé, l'écran annoncerait une déconnexion qui n'a pas eu lieu. `fermerSession` ferme d'abord la session chez Supabase, puis efface les cookies.
- L'appel utilisé se nomme `auth.admin.signOut`, mais il emploie le jeton de l'utilisateur, pas la clé secrète (AD-5 respectée).
- La déconnexion recharge la page entière (`ouvrirPage`) : sinon les écrans protégés restent cachés dans la page.
- Revue BMAD par deux relecteurs indépendants, le 23 décembre : voir « Review Triage Log ».
- Essais à l'écran faits sur la version construite, avec un faux Supabase local. À refaire avec le vrai projet.

## Review Triage Log

Revue du 23 décembre, commune aux stories 1.1 à 1.3, par deux relecteurs indépendants. Chaque remarque est inscrite dans la story qu'elle concerne.

| Relecteur | Remarque | Verdict | Suite et preuve |
|---|---|---|---|
| les deux | Session déjà fermée ailleurs : « Se déconnecter » échoue | medium | Corrigé dans `src/lib/donnees/comptes.ts` ; `tests/deconnexion.test.ts` échoue sans la correction. |
| edge-case-hunter | Téléphone : le bouton Retour laisse le menu ouvert | medium | Corrigé dans `src/components/cadre-application.tsx`. |

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
