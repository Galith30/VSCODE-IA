---
id: 4
type: story
title: "L'administrateur consulte la liste des utilisateurs"
parent: epic-comptes-et-espaces
covers: [E01-REQ-18, E01-REQ-19, E01-REQ-20, E01-REQ-21]
invariants: [INV-12, INV-13, INV-21, INV-22]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/ecrans-secondaires.html]
after: [3]
refined: true
hitl: true
risk: high
---

# L'administrateur consulte la liste des utilisateurs

## Description

L'administrateur voit la liste des comptes, et un collaborateur ne peut pas l'atteindre. Le porteur de projet crée le compte administrateur de développement, lance lui-même le SQL et place la clé secrète Supabase dans `.env.local`.

## Requirements

- **E01-REQ-18 — Liste des utilisateurs :** QUAND l'administrateur ouvre l'administration, l'application doit lister le nom, l'e-mail, le rôle et la date d'inscription de chaque utilisateur.
- **E01-REQ-19 — Administration refusée :** SI un collaborateur demande l'administration, l'e-mail ou la date d'inscription d'un autre compte, ALORS le serveur doit refuser comme pour une page introuvable.
- **E01-REQ-20 — Espaces invisibles pour l'administrateur :** La liste des utilisateurs doit exclure toute information sur les espaces personnels.
- **E01-REQ-21 — Compte administrateur :** Une opération lancée à la main, hors de l'application, doit donner le rôle administrateur à un seul compte.

## Invariants & Boundaries

- Binding invariants: `INV-12` (documents personnels hors de portée de l'administrateur), `INV-13` (rôle administrateur non accessible à l'inscription), `INV-21` (règles dans la base), `INV-22` (clés secrètes côté serveur)
- Hors de cette tâche : onglets « Documents partagés » et « Catégories » (E02), changement de rôle ou désactivation d'un compte (V2).
- Must not change: les règles d'accès aux profils (tâche 1) ; le projet Supabase, sans l'accord explicite du porteur de projet.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-18 | Administrateur, lien « Administration » du menu | Pour chaque compte : nom, e-mail, rôle, date d'inscription ; autant de lignes que dans Supabase | Essai à l'écran |
| E01-REQ-20, INV-12 | Lire toute la liste | Rien sur les espaces personnels, pas même un nombre ; aucun bouton d'action | Essai à l'écran |
| E01-REQ-19 | Collaborateur, menu puis adresse `/admin` | Lien « Administration » absent ; même page introuvable que pour une adresse inconnue | Essai à l'écran |
| E01-REQ-19, INV-1 | Fenêtre privée, adresse `/admin` | Page de connexion | Fenêtre privée |
| E01-REQ-19, INV-21 | Un collaborateur, puis un visiteur, lisent les e-mails et les dates d'inscription dans la base | Refus dans les deux cas | Script SQL de vérification, lancé par le porteur de projet |
| INV-13, INV-21 | Un collaborateur tente de se donner le rôle administrateur | Refus de la base ; rien ne change | Script SQL de vérification, lancé par le porteur de projet |
| INV-21 | Droits de la table des profils, et de toute table ajoutée ici | RLS active ; `anon` : aucun droit ; `authenticated` : lecture seule des profils ; `service_role` : seulement les droits utiles à la liste | Script SQL de vérification, lancé par le porteur de projet |
| E01-REQ-21 | Le fichier SQL qui donne le rôle est lancé, puis relancé pour un autre compte | Un seul administrateur ; le second lancement est refusé avec un message clair | Lancé dans le SQL Editor par le porteur de projet |
| E01-REQ-18 | Clé secrète rendue fausse dans `.env.local`, application relancée | « Impossible de charger les utilisateurs. » et « Réessayer » ; le menu reste utilisable. Clé remise, la liste revient | Essai à l'écran |
| INV-22 | Chercher le début de la clé secrète (`sb_secret_`) dans les fichiers reçus par le navigateur et dans Git | Aucun résultat | Outils du navigateur (F12), puis relecture |
| C2, C4 | Chargement ; 1280, 768, 390 et 320 px ; zoom à 200 % | Tableau en squelettes, puis tableau ; une carte par compte sur téléphone ; pas de défilement horizontal | Essai à l'écran, clavier seul |

Verify: En administrateur, la liste montre chaque compte ; en collaborateur, le lien est absent et l'adresse tapée à la main affiche la page introuvable.

## References

- parent — _bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/epic-comptes-et-espaces.md
- design — docs/DESIGN.md#components
- design — docs/EXPERIENCE.md#écran-9--administration
- design — docs/EXPERIENCE.md#avant-larrivée-de-lia
- design — docs/EXPERIENCE.md#états-communs
- design — docs/maquettes/ecrans-secondaires.html#admin
- architecture — docs/ARCHITECTURE.md (AD-2, AD-5 ; Règles communes : Comptes, Droits d'accès, Changements et vérifications de la base)

## Notes

- Accord à demander avant tout changement Supabase (projet de développement) : 1) créer le compte administrateur ; 2) lui donner son rôle par un fichier SQL ; 3) utiliser la clé secrète, placée par le porteur de projet dans `.env.local`, jamais dans une conversation.
- Étapes du porteur de projet : s'inscrire à l'écran avec une adresse `essai-…@kerynovia.com`, lancer le fichier SQL du rôle, placer la clé secrète, puis lancer le script SQL de vérification.
- Decision: 2026-12-22 — validé par le porteur de projet : le nom et le rôle sont lisibles par tout utilisateur connecté ; le refus protège l'e-mail et la date d'inscription.
- Decision: 2026-12-23 — demandé par le porteur de projet (règles de sa formation) : le SQL est écrit dans `supabase/`, et le porteur de projet le lance dans le SQL Editor. Le script de vérification annule tout à la fin ; aucun script ne se connecte avec un compte d'essai.
- Decision: 2026-12-23 — demandé par le porteur de projet : chaque migration qui crée une table active la RLS et donne explicitement (`GRANT`) les droits strictement nécessaires à `anon`, `authenticated` et `service_role`, sans compter sur les droits automatiques de Supabase. Elle retire les droits inutiles. Le script de vérification contrôle ces droits.
- Cette tâche ne prévoit aucune nouvelle table. Si la liste a besoin d'un droit de plus sur les profils, une migration le donne explicitement, avec l'accord du porteur de projet.
- Decision: 2026-12-23 — fiche validée par le porteur de projet.
- Le fichier du rôle ne contient aucune adresse réelle ni mot de passe : le dépôt est public. Le porteur de projet tape l'adresse dans le SQL Editor.
- La maquette montre trois onglets et oublie la colonne e-mail : EXPERIENCE.md gagne. Seule la partie « Utilisateurs » est construite ici, sans onglet vers une page absente.
- Supabase rend les comptes par pages : la liste doit les réunir tous.
- Contrôle de plus, car le risque est élevé : appeler directement l'action qui charge la liste avec une session de collaborateur, depuis les outils du navigateur ; le serveur refuse.
