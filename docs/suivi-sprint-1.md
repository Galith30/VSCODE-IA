# NexaMind AI — Suivi du sprint 1

> **Objectif :** chacun entre dans l'application avec le bon rôle.
> **Période :** du 23 au 27 décembre 2026, sans le 25 décembre.
> **Résultat à montrer :** un collaborateur s'inscrit, se déconnecte et se reconnecte ; l'administrateur voit la liste des comptes.
> **Mis à jour le :** 22 décembre 2026. Aucune story n'est commencée.

Les critères de chaque story sont dans [epics.md](epics.md#sprint-1). La décision de départ est dans le [contrôle de préparation](controle-preparation.md).

## Les 4 stories

| Story | État | Fiche détaillée | Ce que je dois fournir | Fin conseillée |
|---|---|---|---|---|
| **1.1** Créer son compte | À faire | [Écrite](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-nouveau-collaborateur-cree-son-compte.md) | Mes accords et ma connexion à l'outil Supabase (voir ci-dessous) | Mer. 23 décembre |
| **1.2** Se connecter et protéger les pages | À faire | À écrire, après la 1.1 | Ma validation de la fiche | Jeu. 24 décembre |
| **1.3** Utiliser le menu et se déconnecter | À faire | À écrire, après la 1.2 | Ma validation de la fiche | Sam. 26 décembre |
| **1.4** Consulter la liste des utilisateurs | À faire | À écrire, après la 1.3 | Ma validation de la fiche ; mon accord pour créer le compte administrateur de développement ; la clé secrète Supabase, placée par moi dans `.env.local` | Dim. 27 décembre |

Les stories se font dans cet ordre : chacune a besoin de la précédente. Le rythme est serré, avec une story par jour.

## Les états

| État | Ce que cela veut dire |
|---|---|
| **À faire** | La story n'est pas commencée. |
| **En cours** | Sa fiche est validée, et l'IA la construit. |
| **À tester** | La construction est finie. Je vérifie chaque critère dans le navigateur. |
| **Terminée** | Tous les critères sont à « oui », et le [journal](journal-vibe-coding.md#stories-réalisées) est complété. |

## Avant de commencer la 1.1

- [ ] **Accord 1 :** désactiver la vérification de l'e-mail à l'inscription.
- [ ] **Accord 2 :** exiger un mot de passe de 8 caractères au minimum.
- [ ] **Accord 3 :** créer la table des profils, avec ses règles d'accès et la création automatique du profil.
- [ ] **Accord 4 :** créer des comptes d'essai fictifs.
- [ ] **Accord 5 :** installer dans le projet Zod (vérifie les données), Vitest (lance les tests) et l'outil Supabase (enregistre les changements de la base).
- [ ] **Connexion :** me connecter moi-même à l'outil Supabase quand l'IA me le demandera.
- [ ] **Mots de passe d'essai :** les choisir, uniquement pour ces comptes, et les placer dans `.env.local`.
- [ ] **Test d'une minute :** trouver une personne qui ne connaît pas l'écran d'inscription.

**Mon dépôt GitHub est public.** Aucun mot de passe, code ou clé ne va dans un document, une capture, un commit ou une conversation avec l'IA.

## À la fin du sprint, le 27 décembre

- [ ] Les 4 stories sont terminées.
- [ ] Les écrans du sprint sont testés avec le lecteur d'écran NVDA.
- [ ] Le temps réel par story est noté ci-dessous.
- [ ] Je réponds au point de contrôle : si le rythme ne suit pas, la story 4.10 est **reportée**, pas retirée.

| Story | Date de fin réelle | Temps passé |
|---|---|---|
| 1.1 | | |
| 1.2 | | |
| 1.3 | | |
| 1.4 | | |
