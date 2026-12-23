# NexaMind AI — Suivi du sprint 1

> **Objectif :** chacun entre dans l'application avec le bon rôle.
> **Période :** du 23 au 27 décembre 2026, sans le 25 décembre. Ces dates sont des repères : la qualité passe avant.
> **Résultat à montrer :** un collaborateur s'inscrit, se déconnecte et se reconnecte ; l'administrateur voit la liste des comptes.
> **Mis à jour le :** 23 décembre 2026. Les 4 fiches sont validées. La 1.1 est prête ; aucune story n'est commencée.

Les critères de chaque story sont dans [epics.md](epics.md#sprint-1). La décision de départ est dans le [contrôle de préparation](controle-preparation.md).

## Les 4 stories

| Story | État | Fiche détaillée | Ce que je dois fournir | Fin conseillée |
|---|---|---|---|---|
| **1.1** Créer son compte | **Prête** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-nouveau-collaborateur-cree-son-compte.md) | Pendant la story : les réglages Supabase, la migration et le script de vérification, que je lance moi-même | Mer. 23 décembre |
| **1.2** Se connecter et protéger les pages | À faire | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-se-connecte-et-les-pages-sont-protegees.md) | Un compte d'essai à supprimer dans Supabase pendant les tests | Jeu. 24 décembre |
| **1.3** Utiliser le menu et se déconnecter | À faire | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-se-repere-dans-le-menu-et-se-deconnecte.md) | Rien de particulier | Sam. 26 décembre |
| **1.4** Consulter la liste des utilisateurs | À faire | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-l-administrateur-consulte-la-liste-des-utilisateurs.md) | Mon accord pour créer le compte administrateur de développement ; la clé secrète Supabase, placée par moi dans `.env.local` ; le SQL, lancé par moi | Dim. 27 décembre |

Les stories se font dans cet ordre : chacune a besoin de la précédente. Une story par jour est un repère : je prends plus de temps si besoin.

## Les états

| État | Ce que cela veut dire |
|---|---|
| **À faire** | La story n'est pas commencée : sa fiche n'est pas encore validée, ou la story précédente n'est pas terminée. |
| **Prête** | Sa fiche est validée, et la story précédente est terminée. Elle peut commencer. |
| **En cours** | L'IA la construit. |
| **À tester** | La construction est finie. Je vérifie chaque critère dans le navigateur. |
| **Terminée** | Tous les critères sont à « oui », et le [journal](journal-vibe-coding.md#stories-réalisées) est complété. |

## Ce que chaque fiche reprend

Ces points étaient déjà décidés. Ils sont dans les fiches.

| Story | À reprendre | Comment je le vérifierai |
|---|---|---|
| **1.2** | Textes provisoires sans IA ; pas de lien « Mot de passe oublié ? » ; session vérifiée auprès de Supabase à chaque page et action | Fenêtre privée, mauvais mot de passe, adresse de retour externe, session fermée en supprimant un compte d'essai |
| **1.3** | Menu toujours visible à 1280 px ; la déconnexion ne ferme que l'appareil utilisé | Écrans de 1280, 768, 390 et 320 px ; deux navigateurs connectés |
| **1.4** | L'e-mail et la date d'inscription sont réservés à l'administrateur ; aucune information sur les espaces personnels | Compte administrateur, puis compte collaborateur ; liste qui ne charge pas |

## Les règles de ma formation

- **Base de données :** l'IA écrit les migrations dans `supabase/migrations/`, et je les lance moi-même dans le SQL Editor. Pas d'outil Supabase en ligne de commande.
- **Tests :** je teste à l'écran. Aucun script ne se connecte avec un compte d'essai.
- **Sécurité :** je lance moi-même un script SQL, qui annule tout à la fin.
- **Droits :** chaque migration qui crée une table active la RLS et donne seulement les droits nécessaires à chaque rôle ; le script SQL le contrôle.
- **Plus tard :** l'IA à la séquence 9, la mise en ligne sur Vercel à la séquence 12, à mon rythme.

| Fichier SQL lancé | Story | Date | Résultat |
|---|---|---|---|
| | | | |

## Avant de commencer la 1.1

- [x] **Accord 1**, donné le 23 décembre **:** désactiver la vérification de l'e-mail à l'inscription.
- [x] **Accord 2**, donné le 23 décembre **:** exiger un mot de passe de 8 caractères au minimum.
- [x] **Accord 3**, donné le 23 décembre **:** créer la table des profils, avec ses règles d'accès et la création automatique du profil.
- [x] **Accord 4**, donné le 23 décembre **:** créer des comptes d'essai fictifs, en `essai-…@kerynovia.com`.
- [x] **Accord 5**, donné le 23 décembre **:** installer dans le projet Zod (vérifie les données) et Vitest (teste les règles du code, sans se connecter à Supabase). L'outil Supabase, prévu au départ, n'est plus installé : règle de ma formation.
- [x] **Projet relié :** l'adresse et la clé publique de Supabase sont dans `.env.local` (vérifié le 23 décembre).
- [x] **Mot de passe de la base :** remplacé par moi dans Supabase le 23 décembre, car l'ancien avait été collé dans une conversation. Ne pas écrire le nouveau ici.
- [x] **Mots de passe d'essai :** choisis par moi, uniquement pour ces comptes. Je les tape à l'écran ; aucun script ne les lit. Je peux donc les retirer de `.env.local` et les garder ailleurs, hors du projet.
- [x] **Fiches 1.1 à 1.4 :** validées par moi le 23 décembre.
- [ ] **Démarrage :** donner mon accord pour commencer le développement de la 1.1.

**Ne bloque pas la 1.1 :** pour le test d'une minute, je me chronomètre d'abord. L'essai avec une personne qui ne connaît pas l'écran se fera plus tard, au plus tard les 26 et 27 janvier.

**Mon dépôt GitHub est public.** Aucun mot de passe, code ou clé ne va dans un document, une capture, un commit ou une conversation avec l'IA.

## À la fin du sprint, le 27 décembre

- [ ] Les 4 stories sont terminées.
- [ ] Les écrans du sprint sont testés avec le lecteur d'écran NVDA.
- [ ] Les comptes d'essai devenus inutiles sont supprimés dans Supabase, par moi.
- [ ] Le temps réel par story est noté ci-dessous.
- [ ] Je réponds au point de contrôle : si le rythme ne suit pas, la story 4.10 est **reportée**, pas retirée.

| Story | Date de fin réelle | Temps passé |
|---|---|---|
| 1.1 | | |
| 1.2 | | |
| 1.3 | | |
| 1.4 | | |
