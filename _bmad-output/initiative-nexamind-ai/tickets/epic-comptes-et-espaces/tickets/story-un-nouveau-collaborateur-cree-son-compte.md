---
id: 1
type: story
title: "Un nouveau collaborateur crée son compte"
parent: epic-comptes-et-espaces
covers: [E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05]
okrs: [OKR-6]
invariants: [INV-13, INV-21, INV-23]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/ecrans-secondaires.html]
after: []
refined: true
hitl: true
risk: medium
---

# Un nouveau collaborateur crée son compte

## Description

Un visiteur s'inscrit et arrive sur un accueil provisoire à son nom, avec le rôle collaborateur. Le porteur de projet approuve puis fait lui-même les réglages Supabase, et lance la migration des profils dans le SQL Editor.

## Requirements

- **E01-REQ-01 — Création du compte :** QUAND un visiteur envoie un nom, un prénom, un e-mail et un mot de passe valides, l'application doit créer son compte et ouvrir sa session.
- **E01-REQ-02 — Rôle imposé :** La base doit donner le rôle collaborateur à chaque nouveau compte, quelles que soient les données envoyées.
- **E01-REQ-03 — Inscription refusée :** SI l'e-mail a déjà un compte ou si le mot de passe ne respecte pas les règles (8 à 64 caractères, avec une majuscule, une minuscule, un chiffre et un signe, sans accent ni trait d'union), ALORS l'application doit l'écrire sous le champ concerné.
- **E01-REQ-04 — Accueil provisoire :** QUAND une session s'ouvre, l'application doit afficher une page d'accueil avec « Bonjour {prénom} » et le rôle.
- **E01-REQ-05 (OKR-6) — Inscription rapide :** L'application doit permettre à une personne qui la découvre de créer son compte en moins d'une minute.

## Invariants & Boundaries

- Binding invariants: `INV-13` (rôle administrateur non accessible à l'inscription), `INV-21` (règles dans la base), `INV-23` (mots de passe protégés)
- Hors de cette tâche : connexion et protection des pages (tâche 2), menu et déconnexion (tâche 3), vrai tableau de bord (E05).
- Must not change: le projet Supabase, sans l'accord explicite du porteur de projet.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-01 | Nom, prénom, e-mail nouveau, mot de passe conforme | Accueil affiché ; toujours connecté après un rechargement | Essai à l'écran |
| E01-REQ-02, INV-13 | Compte fictif créé dans la base en réclamant le rôle administrateur | Profil créé avec le rôle collaborateur | Script SQL de vérification, lancé par le porteur de projet |
| E01-REQ-02, INV-21 | Un collaborateur connecté tente de changer son rôle ou un autre profil | Refus de la base ; rien ne change | Script SQL de vérification, lancé par le porteur de projet |
| INV-21 | Un visiteur sans session lit la table des profils | Refus de la base ; aucune ligne reçue | Script SQL de vérification, lancé par le porteur de projet |
| INV-21 | Droits de la table des profils | RLS active ; `anon` : aucun droit ; `authenticated` : lecture seule ; `service_role` : aucun droit tant qu'aucune fonction n'en a besoin | Script SQL de vérification, lancé par le porteur de projet |
| E01-REQ-03 | E-mail déjà inscrit | « Cette adresse e-mail a déjà un compte. » sous le champ ; saisie conservée, sauf le mot de passe | Essai à l'écran |
| E01-REQ-03 | Mot de passe de 7 caractères | « Le mot de passe doit contenir au moins 8 caractères. » sous le champ ; aucun compte créé | Essai à l'écran ; règle du serveur contrôlée par un test automatique sans connexion |
| E01-REQ-03 | Mot de passe sans majuscule, minuscule, chiffre ou signe ; avec un accent ou un trait d'union | Raison écrite sous le champ ; règles cochées en direct ; aucun compte créé | Essai à l'écran ; règles contrôlées par des tests automatiques |
| Cookies | Première visite, puis visite suivante | Fenêtre d'information à la première visite seulement ; lien « Cookies » pour la relire | Essai à l'écran |
| E01-REQ-03 | Réglage du mot de passe dans Supabase | 8 caractères au minimum | Lu dans Supabase par le porteur de projet |
| E01-REQ-01 | Le porteur de projet supprime un compte d'essai dans Supabase | Suppression acceptée ; le profil disparaît avec le compte | Tableau de bord Supabase |
| E01-REQ-03 | Nom ou prénom vide, ou e-mail mal écrit | Message sous le champ, relié au champ pour un lecteur d'écran | Essai à l'écran et relecture du code ; NVDA à la fin du sprint |
| E01-REQ-01 | Réseau coupé pendant l'envoi | Message d'erreur avec quoi faire ; saisie conservée | Essai à l'écran |
| E01-REQ-04 | Compte « Karim Benali » | « Bonjour Karim » et badge « Collaborateur » | Essai à l'écran |
| E01-REQ-04 | Accueil ouvert sans session | Aucun nom ni rôle affiché ; lien vers l'inscription | Fenêtre privée |
| E01-REQ-05 (OKR-6) | Le porteur de projet se chronomètre | Compte créé en moins d'une minute | Chronomètre |
| E01-REQ-05 (OKR-6) | Plus tard : une personne qui découvre l'écran | Compte créé en moins d'une minute | Chronomètre, au plus tard les 26 et 27 janvier ; ne bloque pas cette tâche |
| INV-23 | Contenu de la table des profils et des journaux | Aucun mot de passe, aucun e-mail dans les profils | Relecture |
| C2, C4 | Vide, envoi en cours, erreur ; 1280, 768, 390 et 320 px ; zoom à 200 % | Tout reste lisible, sans défilement horizontal | Essai à l'écran, clavier seul, puis Lighthouse |

Verify: Le porteur de projet crée un compte en moins d'une minute et lit « Bonjour » avec son prénom ; dans le script SQL, un compte qui réclame le rôle administrateur reste collaborateur.

## References

- parent — _bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/epic-comptes-et-espaces.md
- design — docs/DESIGN.md#components
- design — docs/EXPERIENCE.md#écran-2--inscription
- design — docs/maquettes/ecrans-secondaires.html#inscription
- architecture — docs/ARCHITECTURE.md (AD-1, AD-2, AD-14 ; Règles communes : Changements et vérifications de la base)

## Notes

- Accord à demander avant tout changement Supabase (projet de développement) : 1) désactiver la vérification de l'e-mail ; 2) fixer le mot de passe à 8 caractères minimum ; 3) créer par migration la table des profils, ses règles de lecture, ses droits et la création automatique du profil ; 4) créer des comptes d'essai fictifs.
- Decision: 2026-12-22 — validé par le porteur de projet : le dépôt GitHub est public. Les mots de passe des comptes d'essai ne sont jamais écrits dans le code, les tests, les documents ou les messages de commit. Aucun script ne les lit (règle du 2026-12-23).
- Decision: 2026-12-22 — validé par le porteur de projet : aucune bibliothèque de composants ; les composants sont faits avec Tailwind CSS.
- Decision: 2026-12-23 — validé par le porteur de projet : les 4 changements Supabase ci-dessus et l'installation de Zod et Vitest sont acceptés.
- Decision: 2026-12-23 — validé par le porteur de projet : les comptes d'essai utilisent des adresses `essai-…@kerynovia.com`, car Supabase refuse les domaines d'exemple et de test. Désactiver la vérification de l'e-mail avant de les créer. Le porteur de projet les supprime dans Supabase en fin de sprint.
- Outils à installer dans le projet : Zod et Vitest, aux versions d'ARCHITECTURE.md. Pas d'outil Supabase en ligne de commande.
- Decision: 2026-12-23 — demandé par le porteur de projet (règles de sa formation) : la migration est écrite dans `supabase/migrations/` et il la lance lui-même dans le SQL Editor.
- Decision: 2026-12-23 — demandé par le porteur de projet (règles de sa formation) : les règles de sécurité sont vérifiées par un script SQL, dans `supabase/verifications/`, qu'il lance lui-même et qui annule tout à la fin. Aucun script ne se connecte avec un compte d'essai.
- Decision: 2026-12-23 — demandé par le porteur de projet : il se chronomètre d'abord ; le test d'une minute avec une autre personne se fait plus tard et ne bloque pas cette tâche.
- Decision: 2026-12-23 — demandé par le porteur de projet : chaque migration qui crée une table active la RLS et donne explicitement (`GRANT`) les droits strictement nécessaires à `anon`, `authenticated` et `service_role`, sans compter sur les droits automatiques de Supabase. Elle retire les droits inutiles. Le script de vérification contrôle ces droits.
- Decision: 2026-12-23 — fiche validée par le porteur de projet.
- Decision: 2026-12-23 — demandé par le porteur de projet après ses premiers essais : deux champs, « Nom » puis « Prénom », à la place de « Prénom et nom ». Le prénom affiché est celui du champ « Prénom » ; le premier mot du nom ne sert plus que pour les comptes créés avant.
- Decision: 2026-12-23 — demandé par le porteur de projet : mot de passe de 8 à 64 caractères, avec une majuscule, une minuscule, un chiffre et un signe, sans accent ni trait d'union. La limite de 64 a été choisie par l'IA, à partir de la demande « moins de 72 ».
- Decision: 2026-12-23 — demandé par le porteur de projet : une fenêtre sur les cookies à la première visite. Elle informe et ne demande pas d'accord, car l'application n'a que le cookie de connexion.
- Ordre : réglages Supabase, migration, script de vérification, puis essais à l'écran.
- Decision: 2026-12-22 — validé par le porteur de projet : le prénom affiché est le premier mot du champ « Prénom et nom ».
- Decision: 2026-12-22 — validé par le porteur de projet : les liens « Se connecter » de l'écran d'inscription apparaissent en tâche 2, avec la page de connexion.
- Decision: 2026-12-22 — validé par le porteur de projet : textes ajoutés à ceux d'EXPERIENCE.md — « Indiquez votre prénom et votre nom. », « Cette adresse e-mail n'est pas valide. », « Impossible de créer votre compte. Vérifiez votre connexion puis réessayez. »
