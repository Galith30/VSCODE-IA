---
title: 'Bibliothèque : importer un fichier TXT, Markdown ou PDF'
type: feature
ticket: ''
created: '2026-12-27'
status: built
baseline_revision: '6229772d5154a6113c36e51862a18df9948df5ff'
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

**Traces:** E02-REQ-12 à E02-REQ-17, INV-21

**Problem:** On ne peut ajouter que du texte collé.

**Approach:** Une migration (espace de stockage privé, format et fichier du document), la lecture des fichiers dans le navigateur, puis l'envoi par notre serveur. Le porteur de projet a demandé de développer 2.4 et 2.5 ensemble, sans attendre la validation des fiches.

## Boundaries & Constraints

**Always:** Stockage privé. Un fichier suit les droits de son document. Tout est revérifié par le serveur, puis par la base. Le porteur de projet lance lui-même le SQL. Les cas à vérifier sont les tableaux des fiches 5 et 6.

**Never:** IA, vectorisation ; clé `service_role` ; lire `.env.local` ; exécuter une migration ; se connecter avec un compte d'essai ; envoi direct du navigateur à Supabase (séquence 12) ; remplacer, supprimer (2.6, 2.7) ; document personnel (2.8).

</frozen-after-approval>

## Code Map

- `src/lib/documents/saisie.ts` -- règles partagées entre le navigateur et le serveur
- `src/lib/donnees/documents.ts` -- seul accès à la base et au stockage
- `src/app/api/documents/route.ts` -- ajout d'un document, contrôle de l'origine
- `src/components/formulaire-compte.tsx` -- erreurs du formulaire
- `supabase/verifications/0006_documents.sql` -- modèle du script « B contre A »

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0007_fichiers.sql` -- espace privé, colonnes, droits
- [x] `supabase/verifications/0007_fichiers.sql` -- B contre A ; la 0006 ignore les deux nouvelles colonnes
- [x] `src/lib/documents/`, `src/lib/pdf/` -- contrôles et lecture des fichiers
- [x] `src/lib/donnees/documents.ts`, `src/app/api/documents/` -- dépôt, ajout, lien de téléchargement
- [x] `src/app/(application)/documents/` -- choix du contenu, progression, téléchargement
- [x] `next.config.ts` -- envoi de 25 Mo au lieu de 10
- [x] `tests/` et `docs/exemples-import/` -- règles, routes, formulaire, exemples inventés

**Acceptance Criteria:** ceux des fiches 5 et 6.

## Implementation Notes

- 2026-12-27, trouvé par les essais à l'écran : une apostrophe droite dans le titre faisait perdre le nom du PDF téléchargé dans Edge. Elle est remplacée par « ’ » dans ce nom seulement.
- Affichage, clavier, glisser-déposer, pannes et PDF de 19 Mo : vérifiés dans Edge avec un faux Supabase local, par un script gardé hors du projet.

## Plan Change Log

- 2026-12-27, après les essais du porteur de projet : le nom et la taille d'un fichier refusé restent dans le cadre, avec « Refusé ». Sans nouvelle relecture indépendante, à sa demande.

## Review Triage Log

Relecture du 2026-12-27, un relecteur indépendant. Aucun point sur l'accès aux fichiers d'une autre personne.

| # | Point | Verdict | Preuve | Suite |
|---|---|---|---|---|
| 1 | Nom du PDF téléchargé illisible si le titre a un accent | medium | `@supabase/storage-js` code le nom deux fois (`URLSearchParams`, puis `encodeURI`) | patch |
| 2 | Le serveur ne revérifie pas le contenu d'un TXT ou d'un Markdown | medium | `decoderTexte` n'était appelé que dans le navigateur | patch |
| 3 | La base accepte un document dont le fichier n'existe pas | low | Vrai en appelant Supabase sans passer par l'écran, et seulement pour ses propres documents : le bouton échoue, rien n'est exposé. Le vérifier demanderait une fonction qui ignore la RLS | rejeté, noté |
| 4 | Le serveur lit l'envoi avant de vérifier la session | medium | `lireCorps` passait avant `lireProfil` | patch |
| 5 | En mode « Coller un texte », un fichier lâché remplace la page | medium | La protection était dans la zone du fichier, retirée de l'écran | patch |
| 6 | Un émoji coupé au 150e caractère du titre est refusé par la base | low | `slice` coupe par moitié de caractère ; correction directe | patch |
| 7 | Résultats absents du suivi | false | Le suivi était en cours d'écriture ; complété depuis | rejeté |

## Design Notes

- **Envoi par notre serveur, et non direct (AD-6) :** demandé par le porteur de projet. Le passage à l'envoi direct touchera `envoyer.ts` et la route ; les règles du stockage sont déjà écrites pour lui.
- **Le fichier avant le document :** si le document échoue ensuite, le fichier reste, mais personne ne peut le lire. Son nettoyage est déjà reporté dans ARCHITECTURE.md.
- **`proxyClientMaxBodySize` :** sans ce réglage, le portier coupe en silence un envoi de plus de 10 Mo.
- **pdf.js, version « legacy » :** la même dans Node, pour les tests, et dans des navigateurs un peu anciens. Chargée seulement au choix d'un PDF.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run build` -- expected: aucune erreur
- scripts de `supabase/verifications/` sur une base locale -- expected: « OK » partout
- essais à l'écran dans Edge, faux Supabase local -- expected: tous réussis
