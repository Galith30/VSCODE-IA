---
type: epic
title: "E01 — Comptes et espaces"
parent: initiative-nexamind-ai
covers: [CAP-1, CAP-2, CAP-12]
okrs: [OKR-4, OKR-6]
invariants: [INV-1, INV-5, INV-6, INV-7, INV-8, INV-9, INV-12, INV-13, INV-21, INV-22, INV-23, INV-24, INV-25, INV-28, INV-29, INV-30]
sources:
  - _bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md
  - docs/EXPERIENCE.md
  - docs/ARCHITECTURE.md
companions:
  - docs/EXPERIENCE.md
  - docs/DESIGN.md
  - docs/ARCHITECTURE.md
after: []
refined: true
risk: high
---

# E01 — Comptes et espaces

## Description

Ce lot pose l'identité : compte, rôle et espace personnel protégé par un code. Toutes les règles de confidentialité des lots suivants reposent dessus.

## Outcome

Chaque collaborateur entre dans l'application en moins d'une minute et possède un espace que personne d'autre ne peut ouvrir.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-4 | Informations personnelles d'un autre collaborateur révélées | — | 0 | 0 | 0 | Dans ce lot : essais directs avec un second compte. Les 10 questions pièges sont jouées à partir d'E02. | 5, 6 |
| OKR-6 | Temps pour créer son compte et obtenir une première réponse | — | < 5 min | < 3 min | < 1 min | Dans ce lot : la création du compte seule, en moins d'une minute (CAP-1) | 1 |

## Invariants

- **INV-1 — Accès réservé aux connectés :** SI un visiteur non connecté demande une page de l'application, ALORS l'application doit afficher la page de connexion.
- **INV-5 — Espace personnel verrouillé :** SI l'espace personnel d'un utilisateur est verrouillé, ALORS l'application doit masquer ses documents personnels.
- **INV-6 — Déverrouillage par code :** L'application doit ouvrir l'espace personnel seulement après la saisie du bon code à 6 chiffres.
- **INV-7 — Verrouillage automatique :** SI l'espace personnel reste inactif 15 minutes, ALORS l'application doit le verrouiller.
- **INV-8 — Blocage après erreurs :** SI un utilisateur saisit 5 codes faux de suite, ALORS l'application doit bloquer l'ouverture de son espace personnel pendant 15 minutes.
- **INV-9 — Code oublié :** QUAND un utilisateur déclare avoir oublié son code, l'application doit archiver son espace personnel sans le supprimer, puis lui faire créer un nouvel espace.
- **INV-12 — Documents personnels hors de portée de l'administrateur :** L'application doit refuser à l'administrateur la lecture des documents personnels des autres utilisateurs.
- **INV-13 — Rôle administrateur non accessible à l'inscription :** L'application doit créer chaque nouveau compte avec le rôle collaborateur.
- **INV-21 — Règles dans la base :** La base Supabase doit appliquer les règles de lecture et d'écriture INV-2, INV-3, INV-4, INV-10 à INV-14 et INV-31 par des règles de sécurité sur les lignes (RLS).
- **INV-22 — Clés secrètes côté serveur :** Le serveur doit garder toutes les clés secrètes, dont celles du service d'IA, hors du navigateur.
- **INV-23 — Mots de passe et codes protégés :** L'application doit stocker chaque mot de passe et chaque code sous forme chiffrée et non lisible.
- **INV-24 — Code unique :** L'application doit refuser toute modification du code d'un espace personnel.
- **INV-25 — Ouverture vérifiée par le serveur :** Le serveur doit vérifier que l'espace personnel est ouvert avant de transmettre un document personnel à l'écran ou à l'IA. Seule exception : le chargement des données de démonstration, fictives, lancé à la main. Le minutage des règles INV-7 et INV-8 relève aussi du serveur.
- **INV-28 — Ancien espace retrouvé :** QUAND un utilisateur saisit le code d'un de ses espaces archivés, l'application doit rouvrir cet espace en lecture seule : aucun document ne peut en être déplacé.
- **INV-29 — Fin de l'archive :** QUAND un espace archivé atteint 30 jours, l'application doit le supprimer avec ses documents. Le délai de 30 jours a été confirmé le 2026-12-20.
- **INV-30 — Mot de passe oublié par e-mail :** L'application doit permettre le choix d'un nouveau mot de passe seulement après l'ouverture du lien envoyé par e-mail par Supabase Auth. Ce lien ne sert qu'une fois et expire après un délai court. Cette réinitialisation ne rouvre jamais l'espace personnel : son code reste non récupérable (INV-24).

## Requirements

- **E01-REQ-01 — Création du compte:** QUAND un visiteur envoie un nom, un prénom, un e-mail et un mot de passe valides, l'application doit créer son compte et ouvrir sa session.
- **E01-REQ-02 — Rôle imposé:** La base doit donner le rôle collaborateur à chaque nouveau compte, quelles que soient les données envoyées.
- **E01-REQ-03 — Inscription refusée:** SI l'e-mail a déjà un compte ou si le mot de passe ne respecte pas les règles (8 à 64 caractères, avec une majuscule, une minuscule, un chiffre et un signe, sans accent ni trait d'union), ALORS l'application doit l'écrire sous le champ concerné.
- **E01-REQ-04 — Accueil provisoire:** QUAND une session s'ouvre, l'application doit afficher une page d'accueil avec « Bonjour {prénom} » et le rôle.
- **E01-REQ-05 — Inscription rapide (OKR-6):** L'application doit permettre à une personne qui la découvre de créer son compte en moins d'une minute.
- **E01-REQ-06 — Connexion:** QUAND un utilisateur envoie le bon e-mail et le bon mot de passe, l'application doit ouvrir sa session.
- **E01-REQ-07 — Connexion refusée:** SI l'e-mail ou le mot de passe est faux, ALORS l'application doit afficher un message unique, sans dire lequel.
- **E01-REQ-08 — Pages protégées:** SI un visiteur demande une page protégée, ALORS l'application doit afficher la page de connexion.
- **E01-REQ-09 — Retour à la page demandée:** QUAND un visiteur se connecte après une redirection, l'application doit ouvrir la page interne qu'il avait demandée.
- **E01-REQ-10 — Retour externe refusé:** SI l'adresse de retour n'est pas interne, ALORS l'application doit ouvrir la page d'accueil.
- **E01-REQ-11 — Déjà connecté:** SI un utilisateur connecté ouvre la page de connexion ou d'inscription, ALORS l'application doit ouvrir la page d'accueil.
- **E01-REQ-12 — Session expirée:** SI la session a expiré, ALORS l'application doit afficher « Votre session a expiré. Reconnectez-vous. » sur la page de connexion.
- **E01-REQ-13 — Barre latérale:** L'application doit afficher à gauche, dès 1024 px de large, le logo, le menu, le nom et le rôle.
- **E01-REQ-14 — Menu sur petit écran:** QUAND l'écran fait moins de 1024 px, l'application doit ranger la barre latérale derrière le bouton ☰.
- **E01-REQ-15 — Liens utiles seulement:** Le menu doit montrer seulement les pages déjà construites et permises au rôle de l'utilisateur.
- **E01-REQ-16 — Déconnexion:** QUAND l'utilisateur clique « Se déconnecter », l'application doit fermer sa session et afficher « Vous êtes déconnecté. »
- **E01-REQ-17 — Page introuvable:** SI une adresse est absente ou interdite, ALORS l'application doit afficher le même message d'accès, sans distinguer les deux cas.
- **E01-REQ-18 — Liste des utilisateurs:** QUAND l'administrateur ouvre l'administration, l'application doit lister le nom, l'e-mail, le rôle et la date d'inscription de chaque utilisateur.
- **E01-REQ-19 — Administration refusée:** SI un collaborateur demande l'administration, l'e-mail ou la date d'inscription d'un autre compte, ALORS le serveur doit refuser comme pour une page introuvable.
- **E01-REQ-20 — Espaces invisibles pour l'administrateur:** La liste des utilisateurs doit exclure toute information sur les espaces personnels.
- **E01-REQ-21 — Compte administrateur:** Une opération lancée à la main, hors de l'application, doit donner le rôle administrateur à un seul compte.
- **E01-REQ-22 — Création de l'espace:** QUAND l'utilisateur confirme un code à 6 chiffres et coche « J'ai compris », l'application doit créer et ouvrir son espace personnel.
- **E01-REQ-23 — Création refusée:** SI les deux codes diffèrent, ALORS l'application doit afficher « Les deux codes ne sont pas identiques. »
- **E01-REQ-24 — Code illisible:** La base doit garder une empreinte lente du code, calculée avec un secret du serveur.
- **E01-REQ-25 — Code non modifiable:** L'application doit refuser toute modification du code après la création.
- **E01-REQ-26 — Espace inaccessible aux autres (OKR-4):** La base doit refuser à tout navigateur la lecture et l'écriture des espaces et de leurs ouvertures.
- **E01-REQ-27 — Ouverture par code:** QUAND l'utilisateur saisit le bon code, le serveur doit ouvrir son espace pour cette session seulement.
- **E01-REQ-28 — Code faux:** SI le code est faux, ALORS l'application doit afficher le nombre d'essais restants.
- **E01-REQ-29 — Blocage:** SI 5 codes faux se suivent, ALORS le serveur doit bloquer l'ouverture pendant 15 minutes sur tous les appareils.
- **E01-REQ-30 — Panne non comptée:** SI la vérification échoue à cause d'une panne, ALORS le serveur doit garder le nombre d'essais inchangé.
- **E01-REQ-31 — Verrouillage manuel:** QUAND l'utilisateur clique « Verrouiller », le serveur doit fermer l'espace pour cette session.
- **E01-REQ-32 — Déconnexion et espace:** QUAND l'utilisateur se déconnecte, le serveur doit fermer l'espace ouvert par cette session.
- **E01-REQ-33 — Contenu masqué:** TANT QUE l'espace est verrouillé, l'application doit masquer tout contenu, titre et nombre de documents personnels.
- **E01-REQ-34 — Code oublié sans archivage:** QUAND l'utilisateur clique « Code oublié ? », l'application doit expliquer que le code ne peut pas être récupéré.
- **E01-REQ-35 — Réponse commune aux lots:** La base doit fournir une seule fonction qui dit si un espace donné est ouvert pour la session en cours.
- **E01-REQ-36 — Verrouillage automatique:** SI 15 minutes passent sans activité selon l'horloge de la base, ALORS la base doit considérer l'espace comme verrouillé.
- **E01-REQ-37 — Activité:** QUAND l'utilisateur clique, tape ou défile, l'application doit signaler l'activité au plus une fois par minute.
- **E01-REQ-38 — Pas de réouverture par l'activité:** SI l'espace a expiré, ALORS le serveur doit ignorer le signal d'activité.
- **E01-REQ-39 — Avertissement:** QUAND il reste une minute, l'application doit proposer « Rester ouvert » et « Verrouiller maintenant ».
- **E01-REQ-40 — Minuterie:** TANT QUE l'espace est ouvert, le coffre doit afficher les minutes restantes dans un anneau.
- **E01-REQ-41 — Demande de lien:** QUAND une personne demande un lien, l'application doit afficher le même message, que le compte existe ou non.
- **E01-REQ-42 — E-mail reçu:** QUAND le compte existe, Supabase Auth doit envoyer par Resend un e-mail en français avec un lien valable 30 minutes.
- **E01-REQ-43 — Nouveau mot de passe:** QUAND l'utilisateur clique « Enregistrer » depuis un lien valable, l'application doit changer son mot de passe et consommer le lien.
- **E01-REQ-44 — Lien refusé:** SI le lien a expiré ou a déjà servi, ALORS l'application doit proposer d'en recevoir un nouveau.
- **E01-REQ-45 — Trop de demandes:** SI une adresse reçoit une quatrième demande dans l'heure, ALORS le serveur doit refuser et afficher l'attente restante.
- **E01-REQ-46 — Tout refermer:** QUAND le mot de passe change, le serveur doit fermer toutes les sessions et toutes les ouvertures d'espace de l'utilisateur.
- **E01-REQ-47 — Archivage:** QUAND l'utilisateur confirme avoir oublié son code, le serveur doit archiver son espace, puis lui faire créer un nouvel espace.
- **E01-REQ-48 — Réouverture d'une archive:** QUAND l'utilisateur saisit le code d'un espace archivé, le serveur doit rouvrir cet espace en lecture seule, en indiquant sa date de suppression.
- **E01-REQ-49 — Fin de l'archive:** QUAND une archive atteint 30 jours, la base doit la supprimer avec ses documents.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **1** | Un nouveau collaborateur crée son compte | E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05 | INV-13, INV-21, INV-23 | OKR-6 |
| **2** | Un utilisateur se connecte et les pages sont protégées | E01-REQ-06, E01-REQ-07, E01-REQ-08, E01-REQ-09, E01-REQ-10, E01-REQ-11, E01-REQ-12 | INV-1 | — |
| **3** | Un utilisateur se repère dans le menu et se déconnecte | E01-REQ-13, E01-REQ-14, E01-REQ-15, E01-REQ-16, E01-REQ-17 | INV-1 | — |
| **4** | L'administrateur consulte la liste des utilisateurs | E01-REQ-18, E01-REQ-19, E01-REQ-20, E01-REQ-21 | INV-12, INV-13, INV-21, INV-22 | — |
| **5** | Un utilisateur crée son espace personnel | E01-REQ-22, E01-REQ-23, E01-REQ-24, E01-REQ-25, E01-REQ-26 | INV-12, INV-21, INV-22, INV-23, INV-24 | OKR-4 |
| **6** | Un utilisateur ouvre et verrouille son espace avec son code | E01-REQ-27, E01-REQ-28, E01-REQ-29, E01-REQ-30, E01-REQ-31, E01-REQ-32, E01-REQ-33, E01-REQ-34, E01-REQ-35 | INV-5, INV-6, INV-8, INV-9, INV-24, INV-25 | OKR-4 |
| **7** | L'espace se referme après 15 minutes sans activité | E01-REQ-36, E01-REQ-37, E01-REQ-38, E01-REQ-39, E01-REQ-40 | INV-5, INV-7, INV-25 | — |
| **8** | Un utilisateur choisit un nouveau mot de passe par e-mail | E01-REQ-41, E01-REQ-42, E01-REQ-43, E01-REQ-44, E01-REQ-45, E01-REQ-46 | INV-22, INV-23, INV-24, INV-30 | — |
| **9** | Un code oublié n'oblige plus à perdre son espace (facultatif) | E01-REQ-47, E01-REQ-48, E01-REQ-49 | INV-9, INV-28, INV-29 | — |

## Done when

- Deux comptes collaborateurs et un compte administrateur existent dans le projet de développement.
- Chacun ouvre son propre espace avec son code ; aucun n'ouvre ni ne lit celui d'un autre, même en interrogeant la base directement (OKR-4).
- Un mot de passe oublié se change avec le lien reçu par e-mail, et seulement ainsi (INV-30).
- Les contraintes C1 à C4 d'EXPERIENCE.md sont vérifiées sur chaque écran du lot : au clavier à chaque tâche, avec NVDA une fois à la fin de chaque sprint.
- La tâche 9 est faite, ou reportée par une décision datée.

## Boundaries

- Non-goal: ajouter, lire ou chercher des documents — owner: epic-bibliotheque et epic-recherche.
- Non-goal: le vrai tableau de bord ; ce lot livre un accueil provisoire — owner: epic-tableau-de-bord.
- Non-goal: gérer les documents et les catégories dans l'administration — owner: epic-bibliotheque.
- Non-goal: désactiver un compte ou changer un rôle dans l'application (V2 du PRD).
- Touch point: E02 relie chaque document personnel à un espace précis, avec la fonction « cet espace est-il ouvert ? » ; owner: epic-comptes-et-espaces.

## References

- parent — _bmad-output/initiative-nexamind-ai/initiative-nexamind-ai.md, section Capabilities
- prd — _bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md, sections E01 et Règles métier
- design — docs/EXPERIENCE.md, écrans 1, 2, 6, 9 et 10
- architecture — docs/ARCHITECTURE.md, AD-1 à AD-5, AD-12, AD-14

## Notes

- Decision: 2026-12-22 — le porteur de projet demande de petites tâches ; le lot est donc coupé plus fin que les 1 à 3 tâches habituelles de la méthode.
- Decision: 2026-12-22 — les exigences sont en français (« doit »), comme le PRD ; l'alerte « shall » de l'outil de contrôle est ignorée.
- Decision: 2026-12-22 — toute migration ou tout réglage Supabase attend l'accord explicite du porteur de projet, tâche par tâche.
- Decision: 2026-12-22 — validé par le porteur de projet : le découpage en 8 tâches, dans cet ordre, plus la tâche 9 facultative.
- Decision: 2026-12-22 — validé par le porteur de projet : E01 crée un compte administrateur de développement (tâche 4) ; celui du jury arrive en E02 avec les données de démonstration.
- Decision: 2026-12-22 — validé par le porteur de projet : E01 livre l'espace personnel et la fonction « cet espace est-il ouvert ? » ; E02 relie chaque document personnel à un espace.
- Decision: 2026-12-22 — validé par le porteur de projet : la liste des utilisateurs est construite en E01 (tâche 4).
- Decision: 2026-12-22 — validé par le porteur de projet : la mise en ligne sur Vercel et le second projet Supabase se font en E02, avec les données de démonstration. Remplacé le 2026-12-23 : après l'IA, à la séquence 12.
- Decision: 2026-12-22 — validé par le porteur de projet : le menu montre seulement les pages déjà construites ; ses liens apparaissent au fil des lots.
- Assumption: le compteur d'essais revient à zéro après un bon code ou à la fin du blocage.
- Decision: 2026-12-22 — validé par le porteur de projet : un espace archivé s'ouvre en lecture seule ; aucun document ne peut en être déplacé.
- Decision: 2026-12-22 — validé par le porteur de projet : le test avec NVDA se fait une fois à la fin de chaque sprint ; le clavier et les tests de sécurité restent à chaque tâche.
- Decision: 2026-12-22 — réserve acceptée par le porteur de projet : la fiche détaillée de chaque tâche est écrite juste avant sa construction (celles des tâches 1 à 4 ont été écrites ensemble le 2026-12-23, à sa demande). Une tâche sans fiche n'est pas prête et ne commence pas.
- Decision: 2026-12-22 — validé par le porteur de projet : le dépôt GitHub est public ; aucun mot de passe, code ou clé n'y figure, y compris pour les comptes d'essai (règle commune 6 de docs/epics.md).
- Decision: 2026-12-22 — validé par le porteur de projet : le nom et le rôle sont lisibles par tout utilisateur connecté, pour afficher l'auteur d'un document ; l'e-mail et la date d'inscription sont réservés à l'administrateur.
- Decision: 2026-12-23 — validé par le porteur de projet : chaque page et chaque action vérifie auprès de Supabase que la session existe encore ; « Se déconnecter » ferme seulement la session de l'appareil utilisé.
- Decision: 2026-12-23 — demandé par le porteur de projet (règles de sa formation) : les migrations sont écrites dans `supabase/migrations/` et il les lance dans le SQL Editor ; pas d'outil Supabase en ligne de commande.
- Decision: 2026-12-23 — demandé par le porteur de projet (règles de sa formation) : aucun script ne se connecte avec un compte d'essai ; il teste à l'écran, et lance lui-même un script SQL de sécurité qui annule tout à la fin.
- Decision: 2026-12-23 — demandé par le porteur de projet : le test d'une minute avec une autre personne ne bloque pas la tâche 1 ; il se chronomètre d'abord.
- Decision: 2026-12-23 — demandé par le porteur de projet : chaque migration qui crée une table active la RLS, donne explicitement les droits nécessaires à chaque rôle et retire les autres ; le script de vérification les contrôle (docs/ARCHITECTURE.md, Changements et vérifications de la base).
- Decision: 2026-12-23 — les fiches des tâches 1 à 4 sont validées par le porteur de projet.
- Decision: 2026-12-24 — demandé par le porteur de projet : la clé `service_role` n'est pas utilisée. L'espace personnel et la liste des utilisateurs passent par des fonctions de la base (docs/ARCHITECTURE.md, AD-4 et AD-5, version 1.7). Cela remplace, dans la fiche de la tâche 4, tout ce qui parle de clé secrète.
- 2026-12-24 — les fiches des tâches 5 à 7 sont écrites juste avant leur construction ; elles sont validées par le porteur de projet le même jour, après ses essais.
- Decision: 2026-12-24 — validé par le porteur de projet : après 5 codes faux, toute nouvelle ouverture est bloquée 15 minutes sur tous les appareils ; un espace déjà ouvert avec le bon code le reste (INV-8, E01-REQ-29).
- Decision: 2026-12-24 — validé par le porteur de projet, après la relecture : si l'espace existe déjà, `creer_espace` répond toujours `existe_deja` (migration 0004). Elle ne compare pas les codes, n'ouvre pas l'espace, et l'écran rappelle que le premier code reste le bon.
- Decision: 2026-12-24 — validé par le porteur de projet, après la relecture : pendant une panne, l'écran dit que l'essai a peut-être été compté. E01-REQ-30 reste vraie pour une panne avant la vérification.
- Open question: (porteur de projet, seulement si la tâche 9 est construite) que faire si le nouveau code choisi est identique à celui d'un espace archivé ? Le refuser révélerait l'ancien code.
- Assumption: la tâche 9 modifiera d'abord AD-5, dont la liste fermée n'autorise ni l'archivage ni la suppression d'un espace.
