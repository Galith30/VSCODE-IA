---
title: 'Bibliothèque : chercher par mots exacts, gérer les documents partagés et les catégories'
type: feature
ticket: ''
created: '2026-12-29'
status: built
baseline_revision: '1b5b061d1ca9bf88046d7e4a91e32f9ba1a01ab0'
route: full
route_source: pinned
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E02-REQ-33 à E02-REQ-43, INV-3, INV-5, INV-10, INV-11, INV-12, INV-21, INV-31, INV-32, INV-33, OKR-4

**Problem:** On ne peut ni chercher un mot, ni tenir la bibliothèque en ordre quand l'auteur n'est pas là.

**Approach:** Une migration ajoute la recherche en français, les droits de l'administrateur sur les documents partagés et sur les catégories. Les écrans existants sont complétés. Le porteur de projet a demandé 2.10, 2.11 et 2.12 ensemble, sans attendre la validation des fiches.

## Boundaries & Constraints

**Always:** la base refuse même sans passer par l'écran (INV-21). Recherche et administration ne révèlent ni titre, ni extrait, ni nombre d'un dossier personnel. Mes dossiers se cherchent seulement dans mon espace ouvert. L'administrateur n'a aucun droit sur les dossiers des autres ni sur leurs fichiers. Le porteur de projet lance lui-même le SQL. Les cas à vérifier sont les tableaux des fiches 12, 13 et 14.

**Never:** IA ; clé `service_role` ; lire `.env.local` ; exécuter la migration ; commit avant validation ; données de démonstration (2.13) ; Ctrl + K (3.4) ; recherche par le sens (4.4).

</frozen-after-approval>

## Code Map

- `supabase/migrations/0010` -- quatre règles d'accès et statistiques arrêtées : toute nouvelle colonne de `documents` doit l'être aussi
- `supabase/migrations/0007` -- `documents_fichier` : un fichier est toujours dans le dossier de l'auteur. À garder : c'est ce qui empêche de désigner le fichier d'un autre
- `supabase/migrations/0008` -- `fichier_a_effacer(text)`, à compléter pour l'administrateur
- `src/lib/donnees/documents.ts` -- seul accès aux documents ; `modifierDocument` dépose dans le dossier de la personne connectée
- `src/lib/documents/filtres.ts` -- filtres dans l'adresse ; `bibliotheque/filtres.tsx` et `liste.tsx` servent aussi à l'administration
- `src/app/(application)/bibliotheque/personnel/` -- aucun paramètre dans l'adresse, à garder
- `src/app/(application)/admin/page.tsx` -- liste des utilisateurs, à déplacer dans son onglet

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0011_recherche_administration.sql` -- recherche, « modifié par », règles, catégories
- [x] `supabase/verifications/0011_recherche_administration.sql` -- B contre A, administrateur contre A ; anciens scripts adaptés
- [x] `src/lib/donnees/`, `src/lib/documents/` -- chercher, remplacer comme administrateur, catégories
- [x] `src/app/(application)/bibliotheque/` -- champ, extraits, recherche dans l'espace
- [x] `src/app/(application)/admin/` -- trois onglets
- [x] `tests/` -- adresses, recherche, administration, catégories

**Acceptance Criteria:** ceux des fiches 12, 13 et 14.

## Review Triage Log

Relecture « quick », un relecteur sans contexte, 2026-12-29. Aucun accès trouvé au titre, à l'extrait, au nombre ou au fichier d'un dossier personnel d'une autre personne.

- **medium, corrigé** : des pluriels courts n'étaient pas trouvés (« élu / élus »). Vérifié sur environ 400 mots courants : « crédits », « forfaits », « loyers » et « loisirs » manquaient aussi. `texte_a_chercher` complétée, trois lignes ajoutées au script SQL. « bijou / bijoux », cité par le relecteur, marchait déjà.
- **medium, corrigé** : un mot trouvé seulement dans le titre ou les mots-clés n'était montré nulle part, contre la fiche 12. Le titre est maintenant surligné, et les mots-clés trouvés sont affichés.
- **medium, corrigé** : beaucoup de très longs documents pouvaient faire dépasser le délai de la base. La recherche des passages s'arrête après 3 secondes ; un texte sans le mot n'est plus parcouru.
- **low, corrigé** : pas de passage après le 100e résultat. La limite en nombre est remplacée par la limite de temps.
- **low, corrigé** : changer seulement `nom_fichier`, en appelant Supabase sans l'application, n'était pas noté dans « modifié par ».

## Design Notes

- **Une fonction de recherche (AD-8) :** `chercher_documents`, avec une portée. Elle s'exécute avec les droits de la personne.
- **Mots personnels hors de l'adresse :** la recherche dans l'espace passe par une action serveur, pas par `?q=`.
- **Lignes plutôt que tableau :** l'administration réutilise la « ligne de document » d'EXPERIENCE.md, déjà adaptée au téléphone.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
- scripts de `supabase/verifications/` sur une base locale -- expected: « OK » partout
- essais à l'écran dans Edge, faux Supabase local -- expected: tous réussis
