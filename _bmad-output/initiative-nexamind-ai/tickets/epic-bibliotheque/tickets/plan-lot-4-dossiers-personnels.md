---
title: 'Bibliothèque : ranger et gérer ses dossiers clients personnels'
type: feature
ticket: ''
created: '2026-12-28'
status: built
baseline_revision: '3a84be850dbc2a8c419c64df284464ed22ceb6ad'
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

**Traces:** E02-REQ-25 à E02-REQ-32, INV-3, INV-4, INV-5, INV-12, INV-21, INV-25, INV-31, INV-32, OKR-4

**Problem:** L'espace personnel s'ouvre et se verrouille, mais on ne peut rien y ranger.

**Approach:** Une migration ajoute la visibilité « personnel », reliée à l'espace de l'auteur, et change les quatre règles d'accès. Les écrans des documents partagés servent aussi aux dossiers personnels. Le porteur de projet a demandé 2.8 et 2.9 ensemble, sans attendre la validation des fiches.

## Boundaries & Constraints

**Always:** la base refuse même sans passer par l'écran (INV-21). Auteur, espace ouvert dans cette session, moins de 15 minutes (AD-3). Verrouillé : ni titre, ni nombre, ni texte, ni fichier. Un dossier personnel ne devient jamais partagé, ni l'inverse. Une saisie masquée n'est jamais perdue à cause du verrouillage. Le porteur de projet lance lui-même le SQL. Les cas à vérifier sont les tableaux des fiches 10 et 11.

**Never:** IA ; clé `service_role` ; lire `.env.local` ; exécuter la migration ; recherche (2.10) ; droits de l'administrateur (2.11) ; archivage (1.9).

</frozen-after-approval>

## Code Map

- `supabase/migrations/0003` -- `espace_est_ouvert(uuid)`, à réutiliser ; `0006` -- `reservee` relie déjà « personnel » à « Dossiers clients » ; `0007` -- un fichier suit déjà les droits de son document ; `0008` -- `fichier_a_effacer` voit déjà les dossiers verrouillés
- `src/lib/donnees/documents.ts` -- seul accès à la base et au stockage
- `src/app/(application)/documents/formulaire-document.tsx` -- la saisie vit dans son état : elle survit si seul l'affichage change
- `src/components/espace/contexte-espace.tsx` -- `useEspace()` ; masque à temps, même sans réseau
- `src/app/(application)/bibliotheque/personnel/espace-personnel.tsx` -- écran verrouillé, à partager

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0010_documents_personnels.sql` -- colonne, contraintes, règles, deux fonctions
- [x] `supabase/verifications/0010_documents_personnels.sql` -- B contre A, administrateur, A verrouillé ; 0006 adaptée
- [x] `src/lib/donnees/documents.ts`, `src/lib/documents/saisie.ts`, `src/app/api/documents/` -- ajout personnel, réponse « verrouillé »
- [x] `src/components/espace/` -- garde d'un contenu personnel
- [x] `src/app/(application)/` -- liste, page, formulaire
- [x] `tests/` -- routes, formulaire masqué, choix « Personnel »

**Acceptance Criteria:** ceux des fiches 10 et 11.

## Implementation Notes

- L'adresse `/bibliotheque/personnel` n'a aucun paramètre : les titres (1 000 au plus) arrivent ensemble, et « Afficher plus » agit dans la page. En quittant la page, la liste revient aux 20 premiers.
- Un fichier envoyé est effacé si l'enregistrement d'un dossier **personnel** échoue. Pour un document partagé, rien ne change.

## Plan Change Log

- **2026-12-28, essai 5 du porteur de projet :** « Partagé » parfois coché en venant de l'espace. Reproduit avec Retour et Suivant (formulaire gardé par Next.js), pas avec le lien. L'adresse porte maintenant `?visibilite=` ; absente ou inconnue, rien n'est coché. Un ajout sans saisie repart de zéro quand on quitte la page (`formulaire-document.tsx`). `nouveau/formulaire-ajout.tsx` ne montre pas un formulaire en retard sur l'adresse. Tests : `tests/dossiers-arrivee.test.tsx`.

## Review Triage Log

Relecture « quick », un relecteur sans contexte, 2026-12-28. Aucun accès trouvé pour un autre compte ou l'administrateur au titre, au texte ou au fichier.

- **high, corrigé** : une table déjà analysée avant la 0010 gardait ses statistiques, et l'estimation de l'API donnait « partagés + personnels ». Reproduit sur une base locale : 500 pour 200 partagés et 300 personnels, 3 après correction. La migration efface maintenant ces statistiques.
- **medium, corrigé** : la ligne du script SQL sur les statistiques aurait échoué sur une table déjà analysée. Elle contrôle maintenant les colonnes utiles.
- **medium, corrigé** : après un rechargement, les données de Next.js restaient dans des balises `script` une fois l'espace verrouillé. `GardePersonnel` les retire.
- **medium, corrigé** : « Afficher plus » écrivait `?nombre=40` dans l'adresse, encore visible une fois verrouillé.
- **low, corrigé** : « rien n'a été enregistré » revenait après un second verrouillage sans rapport.
- **low, accepté** : un lien de téléchargement signé reste valable après le verrouillage (60 secondes dans l'application). Écrit dans AD-3 et dans le suivi ; un appel direct à Supabase par l'auteur peut demander plus long, voir `deferred-work.md`.

## Design Notes

- **Pas de rafraîchissement au verrouillage :** sans réseau, Next.js rechargerait la page et la saisie serait perdue. L'affichage est masqué dans le navigateur ; la base protège le reste.
- **Pages gardées en mémoire par Next.js :** un contenu personnel est retiré d'une page dès qu'on la quitte. Il ne réapparaît qu'espace ouvert.
- **Statistiques de la base :** PostgreSQL résume le contenu des colonnes pour estimer un nombre de lignes, et l'API de Supabase sait rendre cette estimation. Elles sont effacées puis arrêtées pour `documents`. Reste un ordre de grandeur de toute la table : environ une ligne annoncée pour 150 documents.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
- scripts de `supabase/verifications/` sur une base locale -- expected: « OK » partout
- essais à l'écran dans Edge, faux Supabase local -- expected: tous réussis
