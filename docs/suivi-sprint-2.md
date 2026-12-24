# NexaMind AI — Suivi du sprint 2

> **Objectif :** chacun possède un espace que personne d'autre ne peut ouvrir.
> **Fin conseillée :** 30 décembre 2026. C'est un repère : la qualité passe avant.
> **Résultat à montrer :** l'espace s'ouvre avec le code, se bloque après 5 erreurs et se referme seul ; un mot de passe oublié se change par e-mail.
> **Mis à jour le :** 24 décembre 2026. Les stories 1.5, 1.6 et 1.7 sont terminées, avec la [1.4 du sprint 1](suivi-sprint-1.md). Il reste la 1.8, qui attend les e-mails.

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
| [Vérification des espaces](../supabase/verifications/0003_espaces_personnels.sql) : « OK » attendu sur 43 lignes | 1.5 à 1.7 | 24 décembre | Lancée par moi. 43 lignes « OK » sur 43. |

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

**À savoir :** la relecture BMAD par des relecteurs séparés n'a pas été faite pour ce lot.

## À la fin du sprint

- [ ] Les stories prévues sont terminées, ou reportées par une décision datée.
- [ ] Les écrans du sprint sont testés avec le lecteur d'écran NVDA.
- [ ] Le temps réel par story est noté ci-dessous.

| Story | Date de fin réelle | Temps passé |
|---|---|---|
| 1.5 | 24 décembre | à compléter |
| 1.6 | 24 décembre | à compléter |
| 1.7 | 24 décembre | à compléter |
