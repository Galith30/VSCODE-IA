---
title: 'Bibliothèque de démonstration, nettoyage des essais et date de modification dans les listes'
type: feature
ticket: ''
created: '2026-12-29'
status: built
baseline_revision: '7f7ab70'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: [docs/ARCHITECTURE.md, docs/EXPERIENCE.md, docs/demonstration/documents.md, docs/demonstration/jeux-de-test.md]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** CAP-11, INV-3, OKR-1, OKR-4

**Problem:** La bibliothèque ne contient que des essais. Ni le jury, ni l'assistant n'ont de quoi travailler. Les listes ne disent pas qu'un document a changé.

**Approach:** 2.13a : écrire 18 documents partagés, 2 dossiers personnels et les jeux de test. 2.13b : deux scripts SQL séparés, charger et nettoyer, lancés par le porteur de projet. En plus : une migration rend « modifié le » dans les listes.

**Signe de réussite :** les 8 essais du lot sont réussis, et un second lancement du chargement ne crée aucun doublon.

## Boundaries & Constraints

**Always:** le porteur de projet valide les textes avant tout chargement, crée les comptes et les codes à l'écran, et lance le SQL. Un dossier personnel est rangé dans l'espace de son auteur. Le nettoyage montre d'abord, et garde le compte administrateur.

**Never:** exécuter un script sur Supabase ; clé `service_role` ; lire `.env.local` ; mot de passe, code ou e-mail dans Git ; IA et vecteurs ; commit avant validation ; second compte administrateur.

**Décisions du 2026-12-29 :** le compte administrateur du porteur de projet reste ici ; « Sophie Martin » sera créée dans la base de démonstration. Les documents d'essai de l'administrateur partent aussi, y compris personnels ; son compte et son espace restent. Le nettoyage ne supprime rien sans confirmation, et ne touche ni aux catégories, ni aux réglages. Un document piégé est écrit dans jeux-de-test.md, hors de la bibliothèque.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| CAP-11 | Premier chargement | Administrateur, Léa, Karim et leurs 2 espaces prêts | 18 partagés, 2 personnels | Aucune |
| CAP-11 | Second chargement | Déjà chargé, un texte modifié | Aucun doublon, texte d'origine revenu | Aucune |
| CAP-11 | Compte ou espace absent, ou deux comptes du même nom | Chargement | Rien n'est écrit | Le message dit quoi créer |
| INV-3 | Dossiers personnels | Karim, puis l'administrateur | Aucun accès à celui de Léa | Page introuvable |
| — | Nettoyage, étape « montrer » | Réglage de départ | Liste de ce qui partira, rien n'est supprimé | — |
| — | Nettoyage, comptes à garder introuvables | Suppression demandée | Rien n'est supprimé | Le message dit pourquoi |
| — | Nettoyage, fichiers restants | Fichiers dans Storage | La liste de ces fichiers est donnée | À effacer à l'écran Storage |

</frozen-after-approval>

## Code Map

- `supabase/migrations/0011` -- `lister_documents` et `chercher_documents` ; `lister_dossiers_personnels` est dans la `0010`. Aucune ne rend `modifie_le`
- `src/lib/donnees/documents.ts` -- `schemaResume`, commun aux trois listes ; `schemaDocument` a déjà `modifie_le`
- `src/components/documents/elements.tsx` -- `InfosDocument` affiche déjà « Modifié le » s'il est fourni
- Déclencheurs à respecter : `ranger_document_personnel` (exige l'espace), `refuser_changement_visibilite`, `noter_modification_document` (muet sans personne connectée)
- `documents_auteur` sans « on delete » -- supprimer les documents avant les comptes
- `supabase/operations/donner-role-administrateur.sql` -- modèle pour une opération, refuse un second administrateur

## Tasks & Acceptance

**Execution:**
- [x] `docs/demonstration/` -- documents et jeux de test
- [x] `supabase/operations/charger-demonstration.sql` -- identifiants fixes, remise à l'état de départ
- [x] `supabase/operations/supprimer-essais.sql` -- montrer, puis supprimer
- [x] `supabase/migrations/0012_*.sql`, `supabase/verifications/0012_*.sql` -- `modifie_le` dans les listes
- [x] `src/lib/donnees/documents.ts`, `tests/` -- date dans les listes ; textes du SQL identiques à ceux du brouillon
- [x] `docs/suivi-sprint-5.md`, journal, fiches -- mise à jour, 8 essais

**Acceptance Criteria:**
- CAP-11 : QUAND un nouveau compte ouvre la bibliothèque, l'application doit montrer 18 documents dans 5 catégories.
- OKR-4 : QUAND les 10 questions pièges sont cherchées, l'application ne doit rien montrer du dossier d'un autre.
- QUAND un document a été modifié, sa ligne doit montrer aussi la date de modification.

## Implementation Notes

- Construit directement, sans sous-agent : tout le contexte était déjà chargé. Une relecture indépendante suit.
- Base jetable : PGlite, hors du projet.

## Review Triage Log

Relecture « quick », un relecteur sans contexte, 2026-12-29. Aucune fuite sur les dossiers personnels ; rien n'est supprimé avec MONTRER ; les comptes gardés et les catégories sont protégés.

- **medium, corrigé** : le SQL Editor peut ajouter à la fin du script l'activation de la RLS sur les tables temporaires, déjà disparues. Une erreur s'affichait alors que la suppression était faite. Les scripts l'activent eux-mêmes, et le suivi l'explique.
- **medium, corrigé** : rien ne disait de remettre MONTRER. Ajouté au script, à son résultat et au suivi.
- **low, corrigé** : l'avertissement « destructive » apparaît aussi avec MONTRER.
- **low, corrigé** : « acompte » trouve deux documents, l'essai 6 n'en annonçait qu'un.
- **medium, corrigé** : epics.md ne disait pas que « Sophie Martin » arrive avec la 2.14.

## Design Notes

- **Noms plutôt qu'e-mails :** les scripts trouvent Léa Moreau et Karim Benali par leur nom, et l'administrateur par son rôle. Rien à remplacer, aucune adresse dans Git. Un nom absent ou en double arrête tout.
- **Fichiers :** supprimer une ligne en SQL n'efface pas le fichier de Storage. Le script les nomme, l'écran Storage les efface.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
- migrations, vérifications et opérations sur une base locale jetable, chargement lancé deux fois -- expected: « OK », 20 documents
