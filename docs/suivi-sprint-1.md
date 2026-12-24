# NexaMind AI — Suivi du sprint 1

> **Objectif :** chacun entre dans l'application avec le bon rôle.
> **Période :** du 23 au 27 décembre 2026, sans le 25 décembre. Ces dates sont des repères : la qualité passe avant.
> **Résultat à montrer :** un collaborateur s'inscrit, se déconnecte et se reconnecte ; l'administrateur voit la liste des comptes.
> **Mis à jour le :** 24 décembre 2026. Les 4 stories sont terminées. La 1.4 a été faite dans le second lot. La suite du lot est dans le [suivi du sprint 2](suivi-sprint-2.md).

Les critères de chaque story sont dans [epics.md](epics.md#sprint-1). La décision de départ est dans le [contrôle de préparation](controle-preparation.md).

## Les 4 stories

| Story | État | Fiche détaillée | Ce que je dois fournir | Fin conseillée |
|---|---|---|---|---|
| **1.1** Créer son compte | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-nouveau-collaborateur-cree-son-compte.md) | Pendant la story : les réglages Supabase, la migration et le script de vérification, que je lance moi-même | Mer. 23 décembre |
| **1.2** Se connecter et protéger les pages | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-se-connecte-et-les-pages-sont-protegees.md) | Un compte d'essai à supprimer dans Supabase pendant les tests | Jeu. 24 décembre |
| **1.3** Utiliser le menu et se déconnecter | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-se-repere-dans-le-menu-et-se-deconnecte.md) | Rien de particulier | Sam. 26 décembre |
| **1.4** Consulter la liste des utilisateurs | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-l-administrateur-consulte-la-liste-des-utilisateurs.md) | Le SQL, lancé par moi : migration, rôle administrateur, vérification. Plus besoin de clé secrète Supabase | Dim. 27 décembre |

Les stories se font dans cet ordre : chacune a besoin de la précédente. Une story par jour est un repère : je prends plus de temps si besoin.

**Premier lot (23 décembre) :** à ma demande, l'IA a construit les stories 1.1, 1.2 et 1.3 à la suite, sans attendre mes tests entre deux. Je les teste ensemble, dans l'ordre. La 1.4 commence quand les trois sont terminées.

**Où j'en suis (23 décembre) :**

- [x] SQL lancé dans Supabase.
- [x] Application démarrée, page de connexion affichée.
- [x] Textes ajoutés par l'IA validés par moi.
- [x] Revue BMAD par deux relecteurs indépendants : 3 défauts corrigés, [4 points reportés](../_bmad-output/initiative-nexamind-ai/deferred-work.md), dont 2 réglés depuis.
- [x] Premiers essais avec le vrai Supabase : un compte créé, « Bonjour » affiché, mauvais identifiants refusés, adresse déjà utilisée refusée, déconnexion et reconnexion réussies (confirmé par les journaux de Supabase).
- [x] Apparence validée : claire et épurée, avec le logo et les trois textes à droite.
- [x] Changements demandés après ces essais, construits par l'IA : « Nom » et « Prénom » séparés, mot de passe plus fort, fenêtre des cookies.
- [x] Application reconstruite et redémarrée. Un nouveau compte est créé avec les champs « Nom » et « Prénom ».
- [x] Réglage du mot de passe renforcé dans Supabase, fait par moi.
- [x] Essai sur petit écran (iPhone) : tout est bien aligné et fonctionne.
- [x] Texte « Trop d'essais. Patientez quelques minutes puis réessayez. » validé.
- [x] Verrouillage de l'espace personnel après 15 minutes sans activité (story 1.7) : délai confirmé.
- [x] Deux navigateurs **différents** : me déconnecter dans l'un laisse l'autre connecté. Dans un même navigateur, tous les onglets sont déconnectés ensemble : c'est normal.
- [x] Autres critères de la 1.1, de la 1.2 et de la 1.3, à l'écran.
- [x] Accord pour le commit, donné le 23 décembre. L'envoi sur GitHub se fait par moi.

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

| Fichier SQL à lancer, dans cet ordre | Story | Date | Résultat |
|---|---|---|---|
| [Migration des profils](../supabase/migrations/0001_profils.sql), une seule fois | 1.1 | 23 décembre | Lancée par moi. L'IA a vérifié en lecture seule que la table, ses droits et la création automatique du profil sont en place. |
| [Vérification des profils](../supabase/verifications/0001_profils.sql) : « OK » attendu sur 18 lignes | 1.1 | 23 décembre | Lancée par moi. 18 lignes « OK » sur 18. |
| [Rôle administrateur](../supabase/operations/donner-role-administrateur.sql), avec l'adresse tapée dans le SQL Editor | 1.4 | 24 décembre | Lancé par moi. |
| [Migration de la liste](../supabase/migrations/0002_liste_utilisateurs.sql), une seule fois | 1.4 | 24 décembre | Lancée par moi, avec succès. |
| [Vérification de la liste](../supabase/verifications/0002_liste_utilisateurs.sql) : « OK » attendu sur 16 lignes | 1.4 | 24 décembre | Lancée par moi. 16 lignes « OK » sur 16. |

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
- [x] **Réglages Supabase :** « Confirm email » désactivé et mot de passe de 8 caractères au minimum, faits par moi le 23 décembre.
- [x] **Démarrage :** accord donné le 23 décembre pour un premier lot de stories.

**Ne bloque pas la 1.1 :** pour le test d'une minute, je me chronomètre d'abord. L'essai avec une personne qui ne connaît pas l'écran se fera plus tard, au plus tard les 26 et 27 janvier.

**Mon dépôt GitHub est public.** Aucun mot de passe, code ou clé ne va dans un document, une capture, un commit ou une conversation avec l'IA.

## À la fin du sprint, le 27 décembre

- [x] Les 4 stories sont terminées (24 décembre).
- [ ] Les écrans du sprint sont testés avec le lecteur d'écran NVDA.
- [ ] Les comptes d'essai devenus inutiles sont supprimés dans Supabase, par moi.
- [ ] Le temps réel par story est noté ci-dessous.
- [ ] Je réponds au point de contrôle : si le rythme ne suit pas, la story 4.10 est **reportée**, pas retirée.

| Story | Date de fin réelle | Temps passé |
|---|---|---|
| 1.1 | 23 décembre | à compléter |
| 1.2 | 23 décembre | à compléter |
| 1.3 | 23 décembre | à compléter |
| 1.4 | 24 décembre | à compléter |
