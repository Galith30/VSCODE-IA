---
id: 3
type: story
title: "Un utilisateur se repère dans le menu et se déconnecte"
parent: epic-comptes-et-espaces
covers: [E01-REQ-13, E01-REQ-14, E01-REQ-15, E01-REQ-16, E01-REQ-17]
invariants: [INV-1]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md, docs/maquettes/tableau-de-bord.html]
after: [2]
refined: true
hitl: false
risk: low
---

# Un utilisateur se repère dans le menu et se déconnecte

## Description

Un utilisateur connecté navigue avec la barre latérale, sur ordinateur comme sur téléphone, et se déconnecte. Une adresse inconnue affiche une page claire.

## Requirements

- **E01-REQ-13 — Barre latérale :** L'application doit afficher à gauche, dès 1024 px de large, le logo, le menu, le nom et le rôle.
- **E01-REQ-14 — Menu sur petit écran :** QUAND l'écran fait moins de 1024 px, l'application doit ranger la barre latérale derrière le bouton ☰.
- **E01-REQ-15 — Liens utiles seulement :** Le menu doit montrer seulement les pages déjà construites et permises au rôle de l'utilisateur.
- **E01-REQ-16 — Déconnexion :** QUAND l'utilisateur clique « Se déconnecter », l'application doit fermer sa session et afficher « Vous êtes déconnecté. »
- **E01-REQ-17 — Page introuvable :** SI une adresse est absente ou interdite, ALORS l'application doit afficher le même message d'accès, sans distinguer les deux cas.

## Invariants & Boundaries

- Binding invariants: `INV-1` (accès réservé aux connectés)
- Hors de cette tâche : lien « Administration » (tâche 4), coffre personnel (tâches 5 à 7), liens Bibliothèque et Assistant IA et bouton « Rechercher… » (lots suivants).
- Must not change: la connexion et la protection des pages (tâche 2) ; la base et les réglages Supabase. Cette tâche ne contient aucune migration.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-13 | Écran de 1280 px, puis 1024 px | Barre à gauche toujours visible : logo, menu, avatar, nom, rôle et « Se déconnecter » | Essai à l'écran |
| E01-REQ-14 | 768, 390 et 320 px, à la souris | ☰ ouvre le menu depuis la droite ; ✕, le voile ou un lien le ferme | Essai à l'écran |
| E01-REQ-14 | 768 px, au clavier seul | Entrée ouvre le menu, Échap le ferme ; le focus revient sur ☰ ; menu fermé, Tab n'y entre pas | Clavier seul |
| E01-REQ-15 | Compte collaborateur | Un seul lien, « Tableau de bord », marqué comme actif ; ni lien vers une page absente, ni « Administration » | Essai à l'écran |
| E01-REQ-16 | Clic sur « Se déconnecter » | Page de connexion avec « Vous êtes déconnecté. » | Essai à l'écran |
| E01-REQ-16, INV-1 | Après la déconnexion : bouton Retour, puis adresse de l'accueil | Aucune page protégée ne réapparaît ; la connexion s'affiche | Essai à l'écran |
| E01-REQ-16 | Même compte ouvert dans deux navigateurs ; déconnexion dans le premier, rechargement du second | Le second reste connecté | Fenêtre normale et fenêtre privée |
| E01-REQ-16 | Réseau coupé, clic sur « Se déconnecter » | Message d'erreur ; l'écran n'annonce pas une déconnexion qui n'a pas eu lieu | Essai à l'écran |
| E01-REQ-17 | Connecté, adresse inconnue : `/nimporte-quoi` | « Ce contenu n'existe pas ou ne vous est pas accessible. » et « Retour à l'accueil » | Essai à l'écran |
| E01-REQ-17, INV-1 | Fenêtre privée, adresse inconnue | Page de connexion | Fenêtre privée |
| C4, accessibilité | Premier appui sur Tab ; 320 px ; zoom à 200 % | Lien « Aller au contenu » ; tout reste lisible, sans défilement horizontal | Essai à l'écran, clavier seul |

Verify: À 1280 px, le menu est toujours visible ; à 768, 390 et 320 px, il s'ouvre et se ferme à la souris et au clavier. Se déconnecter dans un navigateur laisse le second connecté ; après la déconnexion, le bouton Retour ne montre plus de page protégée.

## References

- parent — _bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/epic-comptes-et-espaces.md
- design — docs/DESIGN.md#components
- design — docs/EXPERIENCE.md#navigation
- design — docs/EXPERIENCE.md#états-communs
- design — docs/EXPERIENCE.md#responsive
- design — docs/maquettes/tableau-de-bord.html
- architecture — docs/ARCHITECTURE.md (Règles communes : Comptes)

## Notes

- Decision: 2026-12-23 — validé par le porteur de projet : la déconnexion ferme seulement la session de l'appareil utilisé (portée `local` de Supabase).
- Decision: 2026-12-22 — validé par le porteur de projet : le menu montre seulement les pages déjà construites. La maquette et DESIGN.md montrent le menu final.
- Decision: 2026-12-23 — demandé par le porteur de projet (règles de sa formation) : aucun script ne se connecte avec un compte d'essai ; cette fiche se vérifie à l'écran.
- La page introuvable est la même pour une adresse absente et une adresse interdite. Le cas interdit, `/admin` en collaborateur, se teste en tâche 4.
- Decision: 2026-12-23 — texte validé par le porteur de projet, en plus de ceux d'EXPERIENCE.md — déconnexion impossible : « Impossible de vous déconnecter. Vérifiez votre connexion puis réessayez. »
- Decision: 2026-12-23 — fiche validée par le porteur de projet.
