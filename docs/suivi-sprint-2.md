# NexaMind AI — Suivi du sprint 2

> **Objectif :** chacun possède un espace que personne d'autre ne peut ouvrir.
> **Fin conseillée :** 30 décembre 2026. C'est un repère : la qualité passe avant.
> **Résultat à montrer :** l'espace s'ouvre avec le code, se bloque après 5 erreurs et se referme seul ; un mot de passe oublié se change par e-mail.
> **Mis à jour le :** 24 décembre 2026. Les stories 1.5, 1.6 et 1.7 sont terminées, avec la [1.4 du sprint 1](suivi-sprint-1.md). La relecture BMAD est faite ; ses corrections sont construites, testées et validées. Il reste la 1.8, qui attend les e-mails.

Les critères de chaque story sont dans [epics.md](epics.md#sprint-2). Les états et les règles de la formation sont les mêmes que dans le [suivi du sprint 1](suivi-sprint-1.md#les-états).

## Les stories

| Story | État | Fiche détaillée |
|---|---|---|
| **1.5** Créer son espace personnel | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-cree-son-espace-personnel.md) |
| **1.6** Ouvrir et verrouiller son espace | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-ouvre-et-verrouille-son-espace-avec-son-code.md) |
| **1.7** Verrouiller l'espace après 15 minutes | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-l-espace-se-referme-apres-15-minutes-sans-activite.md) |
| **1.8** Changer un mot de passe oublié | À faire | Attend les e-mails, qui ne sont pas configurés |
| **1.9** Retrouver un espace au code oublié | En option | — |

## Ce que je dois faire avant de tester

- [x] Ajouter `SECRET_CODES_ESPACE` dans `.env.local`, et en garder une copie hors du projet. **Si ce secret change ou se perd, tous les codes deviennent inutilisables.**
- [x] Lancer le SQL ci-dessous, après celui de la [story 1.4](suivi-sprint-1.md#les-règles-de-ma-formation).

| Fichier SQL à lancer, dans cet ordre | Story | Date | Résultat |
|---|---|---|---|
| [Migration des espaces](../supabase/migrations/0003_espaces_personnels.sql), une seule fois | 1.5 à 1.7 | 24 décembre | Lancée par moi, avec succès. |
| [Vérification des espaces](../supabase/verifications/0003_espaces_personnels.sql) : « OK » attendu sur 43 lignes | 1.5 à 1.7 | 24 décembre | Lancée par moi. 43 lignes « OK » sur 43, avant la relecture. |
| [Migration « espace déjà créé »](../supabase/migrations/0004_espace_deja_cree.sql), une seule fois : elle remplace seulement la fonction `creer_espace` | 1.5 | 24 décembre | Lancée par moi, avec succès. |
| [Vérification des espaces](../supabase/verifications/0003_espaces_personnels.sql), à relancer : « OK » attendu sur 50 lignes | 1.5 à 1.7 | 24 décembre | Lancée par moi. 50 lignes « OK » sur 50. |

## Ce que l'IA a vérifié (24 décembre)

- [x] Tests automatiques : 85 réussis sur 85. Lint et construction sans erreur.
- [x] Les trois scripts de vérification SQL, sur une base d'essai locale : « OK » sur toutes les lignes.
- [x] 42 essais à l'écran, avec un faux Supabase sur mon ordinateur et des comptes inventés : tous réussis.
- [x] Message d'erreur de la liste des utilisateurs, avec « Réessayer » : vérifié par l'IA avec le faux Supabase seulement.

## Ce que j'ai vérifié (24 décembre)

- [x] Tous les essais proposés, à l'écran, avec mon vrai projet Supabase : tous réussis.
- [x] Pendant le blocage, un espace que je verrouille ne se rouvre pas : il faut attendre la fin du délai.
- [x] Fiches 1.5 à 1.7 et textes ajoutés par l'IA : validés.
- [x] **Décision :** après 5 codes faux, toute nouvelle ouverture est bloquée 15 minutes partout, mais un espace déjà ouvert avec le bon code le reste.
- [x] Accord pour le commit, donné le 24 décembre. L'envoi sur GitHub se fait par moi.

## Relecture BMAD (24 décembre)

- [x] Quatre relecteurs indépendants ont relu le code, le SQL et les tests. Aucun n'a trouvé de moyen de voir l'espace d'une autre personne.
- [x] 20 remarques gardées, 18 rejetées. Le détail est dans le [plan de la story 1.6](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-ouvre-et-verrouille-son-espace-avec-son-code-plan.md).
- [x] **Décision 1 :** si l'espace existe déjà, l'écran le dit et rappelle que le premier code reste le bon. La base ne dit jamais si le nouveau code est identique, et n'ouvre pas l'espace.
- [x] **Décision 2 :** pendant une panne, l'écran dit que l'essai a peut-être été compté.
- [x] Les 20 corrections sont construites par l'IA. Contrôles : 112 tests automatiques, 50 vérifications SQL sur une base locale, lint et construction sans erreur, 58 essais à l'écran sur 58 avec un faux Supabase. Ces essais ont montré un défaut de plus, corrigé aussi : sur la page de création, corriger un code déjà complet envoyait le curseur dans la confirmation.
- [x] Migration 0004 et vérification, lancées par moi dans Supabase.
- [x] Essais à l'écran refaits par moi, avec mon vrai projet Supabase : tout fonctionne comme prévu.
- [x] Accord pour le commit des corrections, donné le 24 décembre. L'envoi sur GitHub se fait par moi.

## À la fin du sprint

- [ ] Les stories prévues sont terminées, ou reportées par une décision datée.
- [ ] Les écrans du sprint sont testés avec le lecteur d'écran NVDA.
- [ ] Le temps réel par story est noté ci-dessous.

| Story | Date de fin réelle | Temps passé |
|---|---|---|
| 1.5 | 24 décembre | à compléter |
| 1.6 | 24 décembre | à compléter |
| 1.7 | 24 décembre | à compléter |
