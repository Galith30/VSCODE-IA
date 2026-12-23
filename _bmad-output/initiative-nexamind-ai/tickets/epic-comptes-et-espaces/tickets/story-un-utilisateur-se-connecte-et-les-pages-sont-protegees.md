---
id: 2
type: story
title: "Un utilisateur se connecte et les pages sont protégées"
parent: epic-comptes-et-espaces
covers: [E01-REQ-06, E01-REQ-07, E01-REQ-08, E01-REQ-09, E01-REQ-10, E01-REQ-11, E01-REQ-12]
invariants: [INV-1]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/ecrans-secondaires.html]
after: [1]
refined: true
hitl: true
risk: high
---

# Un utilisateur se connecte et les pages sont protégées

## Description

Un utilisateur se connecte et retrouve la page qu'il demandait ; un visiteur ne voit que la connexion et l'inscription. Pour jouer la session fermée, le porteur de projet supprime un compte d'essai dans Supabase.

## Requirements

- **E01-REQ-06 — Connexion :** QUAND un utilisateur envoie le bon e-mail et le bon mot de passe, l'application doit ouvrir sa session.
- **E01-REQ-07 — Connexion refusée :** SI l'e-mail ou le mot de passe est faux, ALORS l'application doit afficher un message unique, sans dire lequel.
- **E01-REQ-08 — Pages protégées :** SI un visiteur demande une page protégée, ALORS l'application doit afficher la page de connexion.
- **E01-REQ-09 — Retour à la page demandée :** QUAND un visiteur se connecte après une redirection, l'application doit ouvrir la page interne qu'il avait demandée.
- **E01-REQ-10 — Retour externe refusé :** SI l'adresse de retour n'est pas interne, ALORS l'application doit ouvrir la page d'accueil.
- **E01-REQ-11 — Déjà connecté :** SI un utilisateur connecté ouvre la page de connexion ou d'inscription, ALORS l'application doit ouvrir la page d'accueil.
- **E01-REQ-12 — Session expirée :** SI la session a expiré, ALORS l'application doit afficher « Votre session a expiré. Reconnectez-vous. » sur la page de connexion.

## Invariants & Boundaries

- Binding invariants: `INV-1` (accès réservé aux connectés)
- Hors de cette tâche : menu et déconnexion (tâche 3), lien « Mot de passe oublié ? » (tâche 8), espace personnel (tâches 5 à 7).
- Must not change: la base et les réglages Supabase. Cette tâche ne contient aucune migration.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-06 | Bon e-mail et bon mot de passe | Accueil avec « Bonjour {prénom} » ; toujours connecté après un rechargement | Essai à l'écran |
| E01-REQ-07 | Mauvais mot de passe, puis e-mail sans compte | Le même message les deux fois : « Adresse e-mail ou mot de passe incorrect. » (code `IDENTIFIANTS_INCORRECTS`) | Essai à l'écran |
| E01-REQ-07 | E-mail mal écrit, ou mot de passe vide | Message sous le champ, relié au champ ; rien n'est envoyé | Essai à l'écran et test automatique sans connexion |
| E01-REQ-06 | Réseau coupé pendant l'envoi | « Connexion impossible. Vérifiez votre réseau. » ; l'e-mail saisi est conservé | Essai à l'écran |
| E01-REQ-08, INV-1 | Fenêtre privée, adresse de l'accueil | Page de connexion, sans message de session expirée | Fenêtre privée |
| E01-REQ-09 | Fenêtre privée, adresse `/?essai=1`, puis connexion | Retour à l'adresse `/?essai=1` | Fenêtre privée |
| E01-REQ-10 | Adresse de retour remplacée par un autre site : `https://exemple.com`, `//exemple.com`, `/\exemple.com` | Accueil de l'application, jamais l'autre site | Premier cas à l'écran ; les trois par un test automatique sans connexion |
| E01-REQ-11 | Déjà connecté, ouvrir `/connexion`, puis `/inscription` | Accueil dans les deux cas | Essai à l'écran |
| E01-REQ-12 | Connecté avec un compte d'essai, que le porteur de projet supprime dans Supabase ; puis recharger la page | Connexion avec « Votre session a expiré. Reconnectez-vous. » | Essai à l'écran |
| E01-REQ-12 | Supabase injoignable (Wi-Fi coupé) pendant qu'on est connecté, puis rechargement | Message d'erreur et « Réessayer », sans annoncer une session expirée ; au retour du réseau, toujours connecté | Essai à l'écran |
| E01-REQ-08 | Inscription : lien sous le formulaire, puis lien du message « Cette adresse e-mail a déjà un compte. » | Les deux « Se connecter » mènent à la connexion ; celle-ci propose « Créer un compte » | Essai à l'écran |
| Avant l'IA | Lire la connexion et l'inscription en entier | Aucun texte ne parle d'IA, d'assistant ou de question ; « Mot de passe oublié ? » est absent | Essai à l'écran |
| C2, C4 | Vide, envoi en cours, erreur ; 1280, 768, 390 et 320 px ; zoom à 200 % | Tout reste lisible, sans défilement horizontal ; deux colonnes sur ordinateur, une sur téléphone | Essai à l'écran, clavier seul |

Verify: Dans une fenêtre privée, l'adresse de l'accueil mène à la connexion, puis revient à l'accueil après le bon mot de passe ; un mauvais mot de passe est refusé. Sur l'inscription, les deux liens « Se connecter » mènent à la connexion.

## References

- parent — _bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/epic-comptes-et-espaces.md
- design — docs/DESIGN.md#components
- design — docs/EXPERIENCE.md#écran-1--connexion
- design — docs/EXPERIENCE.md#écran-2--inscription
- design — docs/EXPERIENCE.md#avant-larrivée-de-lia
- design — docs/EXPERIENCE.md#états-communs
- design — docs/maquettes/ecrans-secondaires.html#connexion
- design — docs/maquettes/ecrans-secondaires.html#inscription
- architecture — docs/ARCHITECTURE.md (Règles communes : Comptes, Gestion des erreurs)

## Notes

- Decision: 2026-12-22 — validé par le porteur de projet : cette tâche met en place les liens « Se connecter » de l'inscription, sous le formulaire et dans le message « Cette adresse e-mail a déjà un compte. »
- Decision: 2026-12-22 — validé par le porteur de projet : textes provisoires « La mémoire de NexaWorks, au même endroit. » et « Des documents classés et partagés » ; « Mot de passe oublié ? » absent jusqu'à la tâche 8.
- Decision: 2026-12-23 — validé par le porteur de projet : chaque page et chaque action vérifie auprès de Supabase que la session existe encore (docs/ARCHITECTURE.md, Comptes).
- Decision: 2026-12-23 — demandé par le porteur de projet (règles de sa formation) : aucun script ne se connecte avec un compte d'essai. Les tests automatiques contrôlent seulement des règles de l'application (adresse de retour, champs), sans contacter Supabase.
- Le cas « session fermée depuis un autre navigateur » se joue ici en supprimant un compte d'essai : l'application ne sait pas encore fermer une session à distance. Il sera rejoué avec deux navigateurs en tâche 8.
- Contrôle de plus, car le risque est élevé : JavaScript désactivé dans le navigateur, l'accueil mène encore à la connexion.
- Decision: 2026-12-23 — texte validé par le porteur de projet, en plus de ceux d'EXPERIENCE.md — mot de passe vide : « Saisissez votre mot de passe. » L'e-mail mal écrit reprend le texte de la tâche 1.
- Decision: 2026-12-23 — fiche validée par le porteur de projet.
