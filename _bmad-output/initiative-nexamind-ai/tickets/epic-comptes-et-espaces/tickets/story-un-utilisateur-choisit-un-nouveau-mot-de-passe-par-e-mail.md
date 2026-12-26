---
id: 8
type: story
title: "Un utilisateur choisit un nouveau mot de passe par e-mail"
parent: epic-comptes-et-espaces
covers: [E01-REQ-41, E01-REQ-42, E01-REQ-43, E01-REQ-44, E01-REQ-45, E01-REQ-46]
invariants: [INV-22, INV-23, INV-24, INV-30]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/ecrans-secondaires.html]
after: [6]
refined: true
hitl: true
risk: high
---

# Un utilisateur choisit un nouveau mot de passe par e-mail

## Description

Une personne qui a oublié son mot de passe en choisit un autre grâce au lien reçu, et tout ce qui était ouvert se referme. Le porteur de projet crée la clé Resend, fait les réglages Supabase et lance la migration.

## Requirements

- **E01-REQ-41 — Demande de lien :** QUAND une personne demande un lien, l'application doit afficher le même message, que le compte existe ou non.
- **E01-REQ-42 — E-mail reçu :** QUAND le compte existe, Supabase Auth doit envoyer par Resend un e-mail en français avec un lien valable 30 minutes.
- **E01-REQ-43 — Nouveau mot de passe :** QUAND l'utilisateur clique « Enregistrer » depuis un lien valable, l'application doit changer son mot de passe et consommer le lien.
- **E01-REQ-44 — Lien refusé :** SI le lien a expiré ou a déjà servi, ALORS l'application doit proposer d'en recevoir un nouveau.
- **E01-REQ-45 — Trop de demandes :** SI une adresse reçoit une quatrième demande dans l'heure, ALORS le serveur doit refuser et afficher l'attente restante.
- **E01-REQ-46 — Tout refermer :** QUAND le mot de passe change, le serveur doit fermer toutes les sessions et toutes les ouvertures d'espace de l'utilisateur.

## Invariants & Boundaries

- Binding invariants: `INV-22` (clés secrètes côté serveur), `INV-23` (mots de passe et codes protégés), `INV-24` (code unique), `INV-30` (mot de passe oublié par e-mail)
- Hors de cette tâche : code d'espace oublié (tâche 9), changement de mot de passe depuis un compte ouvert, projet Supabase de démonstration.
- Must not change: le code de l'espace personnel ; le projet Supabase, sans l'accord du porteur de projet.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-41 | Une adresse avec compte, puis une adresse sans compte | Le même message | Essai à l'écran |
| E01-REQ-42 | Adresse extérieure à l'équipe Supabase | L'e-mail arrive en français, depuis `envoi.kerynovia.com` | Boîte de réception |
| E01-REQ-43, INV-30 | Ouvrir le lien, puis enregistrer | Connexion avec « Mot de passe modifié » ; l'ancien mot de passe est refusé, le nouveau accepté | Essai à l'écran |
| E01-REQ-43 | Choisir le même mot de passe qu'avant | « Ce mot de passe est déjà le vôtre. Choisissez-en un autre. » ; un autre est accepté sur la même page, sans nouveau lien | Essai à l'écran |
| E01-REQ-44 | Rouvrir le même lien et enregistrer | « Ce lien a expiré ou a déjà servi. » et « Recevoir un nouveau lien » | Essai à l'écran |
| E01-REQ-45 | Quatrième demande dans l'heure | Refus avec l'attente en minutes ; aucun e-mail | Essai à l'écran et script SQL |
| E01-REQ-46 | Un second navigateur est connecté, espace ouvert | Il est déconnecté dès la page ou l'action suivante | Deux navigateurs |
| INV-24 | Se reconnecter, puis ouvrir l'espace | L'espace est verrouillé ; l'ancien code l'ouvre | Essai à l'écran |
| INV-21 | Droits de la table des demandes | Aucun droit ; seul `anon` appelle la fonction | Script SQL, lancé par le porteur de projet |

Verify: L'e-mail arrive sur une adresse extérieure à l'équipe Supabase ; le lien marche une seule fois, et un second navigateur connecté est déconnecté.

## References

- parent — _bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/epic-comptes-et-espaces.md
- design — docs/EXPERIENCE.md#écran-10--mot-de-passe-oublié
- design — docs/maquettes/ecrans-secondaires.html#mot-de-passe
- architecture — docs/ARCHITECTURE.md (AD-12)

## Notes

- 2026-12-24 — fiche écrite au moment de la construction, à la demande du porteur de projet. **Validée par le porteur de projet le 2026-12-26.**
- Decision: 2026-12-22 — validé par le porteur de projet : lien « Mot de passe oublié ? » sur la connexion.
- Decision: 2026-12-23 — validé par le porteur de projet : le second navigateur est déconnecté dès la page ou l'action suivante.
- 2026-12-25 — essais du porteur de projet avec le vrai Supabase : E01-REQ-41 à 46 et INV-24 réussis.
- Decision: 2026-12-25 — demandé par le porteur de projet : refuser le même mot de passe, et effacer une erreur dès que son champ est modifié, dans tous les formulaires.
- La clé Resend va seulement dans Supabase : ni dans le code, ni dans `.env.local`, ni dans une conversation.
