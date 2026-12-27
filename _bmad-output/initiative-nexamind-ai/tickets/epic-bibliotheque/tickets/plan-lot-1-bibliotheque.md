---
title: 'Bibliothèque : ajouter, lister, filtrer et lire des textes partagés'
type: feature
ticket: ''
created: '2026-12-26'
status: built
baseline_revision: 'fc3dbf6bcbc1f18d73e54ade34e61a26a349bd7c'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E02-REQ-01 à E02-REQ-11, INV-2, INV-21, INV-31

**Problem:** L'application n'a aucun document : l'équipe ne peut rien partager.

**Approach:** Une migration (catégories et documents), puis les écrans d'ajout, de liste filtrée et de lecture, pour les textes collés seulement. Les quatre fiches sont validées ensemble par le porteur de projet, après ses essais ; il a demandé de développer sans attendre la validation des fiches.

## Boundaries & Constraints

**Always:** INV-2, INV-21, INV-31. Les droits sont dans la base, avec la session de l'utilisateur ; ni clé secrète, ni cache partagé (AD-2, AD-14). Les cas à vérifier sont les tableaux des fiches 1 à 4.

**Never:** IA, statut, recherche ; fichiers (2.4, 2.5) ; modifier, supprimer (2.6, 2.7) ; document personnel (2.8). Exécuter une migration. Se connecter avec un compte d'essai.

</frozen-after-approval>

## Code Map

- `src/lib/donnees/session.ts` -- `exigerProfil`, `lireProfil` : à appeler dans chaque page et chaque route
- `src/lib/donnees/utilisateurs.ts` -- modèle d'une lecture par fonction SQL, vérifiée par Zod
- `src/lib/comptes/erreurs.ts`, `src/components/champs-modifies.ts` -- erreurs qui s'effacent à la frappe
- `src/lib/origine.ts` -- contrôle de l'origine d'une route qui écrit
- `src/components/fenetre.tsx` -- modèle de la fenêtre native, pour le volet
- `supabase/verifications/0003_espaces_personnels.sql` -- modèle du script « B contre A »

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0006_documents.sql` -- tables, droits, lecture et liste
- [x] `supabase/verifications/0006_documents.sql` -- B contre A, droits, catégorie réservée
- [x] `src/lib/documents/`, `src/lib/donnees/documents.ts` -- règles de saisie, filtres, accès
- [x] `src/app/api/documents/` -- ajout d'un texte et lecture pour le volet
- [x] `src/app/(application)/documents/` -- formulaire et page d'un document
- [x] `src/app/(application)/bibliotheque/` -- liste, filtres, volet, onglets
- [x] `tests/` -- règles, routes et adresses

**Acceptance Criteria:** ceux des fiches 1 à 4.

## Implementation Notes

- 2026-12-27, trouvé par le porteur de projet : `onInput` sur le formulaire redessinait la page entre « input » et « change », et la liste déroulante perdait son choix. Remplacé par `onChange` ; `SignalerSaisie` remplace l'événement fabriqué par les mots-clés. Tests : `tests/formulaire-ecran.test.tsx`, avec `jsdom`.

- Affichage, clavier, largeurs de 320 à 1280 px, volet, pannes et « Afficher plus » : vérifiés dans Edge avec un faux Supabase local, par un script gardé hors du projet. Le dossier `tests/` couvre les règles et les routes.
- Un compte qui a ajouté des documents ne peut pas être supprimé : sinon des documents partagés disparaîtraient sans prévenir.

## Plan Change Log

## Review Triage Log

Relecture du 2026-12-26, un relecteur indépendant. Aucun point sur la migration, les droits, le script « B contre A » ni les deux routes.

| # | Point | Verdict | Preuve | Suite |
|---|---|---|---|---|
| 1 | En développement (`npm run dev`), le volet se ferme dès son ouverture | medium | Le mode strict de React rejoue `showModal`, `close`, `showModal` ; `onClose` fermait sans regarder si le volet était rouvert. Déduit du code, non reproduit | patch |
| 2 | L'erreur des mots-clés reste après avoir retiré un mot | medium | Un clic n'émet pas d'événement `input`, seul signal reçu par `FormulaireCompte` | patch |
| 3 | « Annuler » reste actif pendant l'envoi, puis l'utilisateur est ramené au document | medium | `fieldset disabled` ne bloque pas un lien ; `push` était appelé même après un départ | patch |
| 4 | La fenêtre « Quitter sans enregistrer ? » (EXPERIENCE.md, écran 8) est absente | medium | Vrai, mais aucun critère des stories 2.1 à 2.3 ne la demande. Règle V6 : pas construite ; le porteur de projet a décidé le 27 décembre de l'ajouter avec la 2.6 | defer |
| 5 | La liste défile derrière le volet | medium | `showModal` ne bloque pas le défilement de la page | patch |
| 6 | Des vérifications prévues par les fiches n'ont pas de test dans `tests/` | low | Elles sont faites par les essais à l'écran de l'IA, hors du projet ; ce n'était écrit nulle part | noté ci-dessus |
| 7 | Le focus est perdu au dernier « Afficher plus » | medium | Le bouton, qui a le focus, est retiré de la page | patch |

## Design Notes

- L'ajout passe par une adresse dédiée, pas par une action serveur : Next.js limite une action à 1 Mo, et un texte de 500 000 caractères peut dépasser (ARCHITECTURE.md, Conventions).
- La catégorie réservée est refusée par une clé étrangère sur `(categorie_id, reservee)`, et non par la seule RLS : la règle vaut aussi pour un accès qui ignore la RLS.
- La liste vient d'une fonction de la base exécutée avec les droits de l'utilisateur ; la recherche (2.10) la complétera (AD-8).
- Statut et version (AD-7) ne sont pas créés : rien ne les utilise avant la 2.6 et E03.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
- scripts de `supabase/verifications/` sur une base locale -- expected: « OK » partout
