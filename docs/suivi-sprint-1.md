# NexaMind AI — Suivi du sprint 1

> **Objectif :** chacun entre dans l'application avec le bon rôle.
> **Période :** du 23 au 27 décembre 2026, sans le 25 décembre.
> **Résultat à montrer :** un collaborateur s'inscrit, se déconnecte et se reconnecte ; l'administrateur voit la liste des comptes.
> **Mis à jour le :** 23 décembre 2026. Aucune story n'est commencée.

Les critères de chaque story sont dans [epics.md](epics.md#sprint-1). La décision de départ est dans le [contrôle de préparation](controle-preparation.md).

## Les 4 stories

| Story | État | Fiche détaillée | Ce que je dois fournir | Fin conseillée |
|---|---|---|---|---|
| **1.1** Créer son compte | **Prête** | [Écrite](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-nouveau-collaborateur-cree-son-compte.md) | Accords donnés ; restent les points non cochés [ci-dessous](#avant-de-commencer-la-11) | Mer. 23 décembre |
| **1.2** Se connecter et protéger les pages | À faire | À écrire, après la 1.1 | Ma validation de la fiche | Jeu. 24 décembre |
| **1.3** Utiliser le menu et se déconnecter | À faire | À écrire, après la 1.2 | Ma validation de la fiche | Sam. 26 décembre |
| **1.4** Consulter la liste des utilisateurs | À faire | À écrire, après la 1.3 | Ma validation de la fiche ; mon accord pour créer le compte administrateur de développement ; la clé secrète Supabase, placée par moi dans `.env.local` | Dim. 27 décembre |

Les stories se font dans cet ordre : chacune a besoin de la précédente. Le rythme est serré, avec une story par jour.

## Les états

| État | Ce que cela veut dire |
|---|---|
| **À faire** | La story n'est pas commencée, et sa fiche n'est pas encore écrite et validée. |
| **Prête** | Sa fiche est validée, et la story précédente est terminée. Elle peut commencer. |
| **En cours** | L'IA la construit. |
| **À tester** | La construction est finie. Je vérifie chaque critère dans le navigateur. |
| **Terminée** | Tous les critères sont à « oui », et le [journal](journal-vibe-coding.md#stories-réalisées) est complété. |

## Ce que chaque fiche doit reprendre

Ces points sont déjà décidés. Ils évitent d'en oublier un en écrivant les fiches.

| Story | À reprendre | Comment je le vérifierai |
|---|---|---|
| **1.2** | Textes provisoires sans IA ; pas de lien « Mot de passe oublié ? » ; session vérifiée auprès de Supabase à chaque page et action | Fenêtre privée, mauvais mot de passe, adresse de retour externe, session fermée depuis un autre navigateur |
| **1.3** | Menu toujours visible à 1280 px ; la déconnexion ne ferme que l'appareil utilisé | Écrans de 1280, 768, 390 et 320 px ; deux navigateurs connectés |
| **1.4** | L'e-mail et la date d'inscription sont réservés à l'administrateur ; aucune information sur les espaces personnels | Compte administrateur, puis compte collaborateur ; liste qui ne charge pas |

## Avant de commencer la 1.1

- [x] **Accord 1**, donné le 23 décembre **:** désactiver la vérification de l'e-mail à l'inscription.
- [x] **Accord 2**, donné le 23 décembre **:** exiger un mot de passe de 8 caractères au minimum.
- [x] **Accord 3**, donné le 23 décembre **:** créer la table des profils, avec ses règles d'accès et la création automatique du profil.
- [x] **Accord 4**, donné le 23 décembre **:** créer des comptes d'essai fictifs, en `essai-…@kerynovia.com`.
- [x] **Accord 5**, donné le 23 décembre **:** installer dans le projet Zod (vérifie les données), Vitest (lance les tests) et l'outil Supabase (enregistre les changements de la base).
- [x] **Projet relié :** l'adresse et la clé publique de Supabase sont dans `.env.local` (vérifié le 23 décembre).
- [x] **Mot de passe de la base :** remplacé par moi dans Supabase le 23 décembre, car l'ancien avait été collé dans une conversation. Ne pas écrire le nouveau ici.
- [ ] **Connexion :** me connecter moi-même à l'outil Supabase quand l'IA me le demandera.
- [x] **Mots de passe d'essai :** choisis par moi, uniquement pour ces comptes, et placés dans `.env.local` (présence vérifiée le 23 décembre).
- [ ] **Test d'une minute :** trouver une personne qui ne connaît pas l'écran d'inscription.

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
