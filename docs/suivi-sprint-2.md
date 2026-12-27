# NexaMind AI — Suivi du sprint 2

> **Objectif :** chacun possède un espace que personne d'autre ne peut ouvrir.
> **Fin conseillée :** 30 décembre 2026. C'est un repère : la qualité passe avant.
> **Résultat à montrer :** l'espace s'ouvre avec le code, se bloque après 5 erreurs et se referme seul ; un mot de passe oublié se change par e-mail.
> **Mis à jour le :** 26 décembre 2026. Les stories 1.5 à 1.8 sont terminées, avec la [1.4 du sprint 1](suivi-sprint-1.md). Tous mes essais avec mon vrai projet Supabase sont réussis, et le lot de la 1.8 est validé. La relecture de la 1.8 est corrigée et validée. La durée de connexion (choix B) et la déconnexion après 30 minutes sont construites et validées. La 1.9, en option, est reportée. **Le sprint 2 est terminé.**

Les critères de chaque story sont dans [epics.md](epics.md#sprint-2). Les états et les règles de la formation sont les mêmes que dans le [suivi du sprint 1](suivi-sprint-1.md#les-états).

## Les stories

| Story | État | Fiche détaillée |
|---|---|---|
| **1.5** Créer son espace personnel | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-cree-son-espace-personnel.md) |
| **1.6** Ouvrir et verrouiller son espace | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-ouvre-et-verrouille-son-espace-avec-son-code.md) |
| **1.7** Verrouiller l'espace après 15 minutes | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-l-espace-se-referme-apres-15-minutes-sans-activite.md) |
| **1.8** Changer un mot de passe oublié | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-choisit-un-nouveau-mot-de-passe-par-e-mail.md) |
| **1.9** Retrouver un espace au code oublié | En option, **reportée** le 26 décembre | — |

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

## Story 1.8 — Mot de passe oublié

**Ce que l'IA a vérifié (24 décembre)**

- [x] 133 tests automatiques sur 133. Lint et construction sans erreur.
- [x] Vérifications SQL sur une base locale : « OK » sur toutes les lignes, dont 20 nouvelles.
- [x] 85 essais à l'écran sur 85 avec un faux Supabase, dont 27 nouveaux. L'envoi réel d'un e-mail n'a pas pu être essayé.

**Ce que je dois faire** (réglages et SQL faits le 24 décembre ; le reste est reporté au 25 décembre au soir ou au samedi 26)

- [x] Resend : créer une clé « Sending access » pour `envoi.kerynovia.com`. Elle va seulement dans Supabase.
- [x] Supabase, envoi des e-mails (SMTP) : `smtp.resend.com`, port `465`, utilisateur `resend`, mot de passe = la clé Resend.
- [x] Supabase, durée du lien (« Email OTP expiration ») : `1800` secondes.
- [x] Supabase, adresse de l'application (« Site URL ») : `http://localhost:3000`, sans barre à la fin.
- [x] Supabase, modèle « Reset password » : objet « Choisissez un nouveau mot de passe », et le [texte de l'e-mail](../supabase/emails/mot-de-passe-oublie.html).
- [x] Lancer la [migration des demandes](../supabase/migrations/0005_demandes_de_lien.sql), une seule fois : lancée par moi, avec succès.
- [x] Lancer la [vérification des demandes](../supabase/verifications/0005_demandes_de_lien.sql) : lancée par moi, 20 lignes « OK » sur 20.
- [x] Essais à l'écran du 25 décembre, avec mon vrai projet Supabase. Réussis : e-mail en français reçu depuis `envoi.kerynovia.com` ; ancien mot de passe refusé, nouveau accepté ; autre navigateur déconnecté ; espace ouvert avec le même code ; lien déjà utilisé refusé ; 4e demande refusée ; même message pour une adresse sans compte.
- [x] Essais des corrections ci-dessous, le 26 décembre, avec mon vrai projet Supabase : les 5 sont réussis.
- [x] Fiche, textes et lot validés ; accord pour le commit donné le 26 décembre. L'envoi sur GitHub se fait par moi.

**Ce que j'ai trouvé pendant mes essais, corrigé par l'IA (25 décembre)**

| Ce que j'ai vu | Cause | Correction |
|---|---|---|
| Le même mot de passe qu'avant était accepté | L'application le traitait comme un succès | Refusé, avec un message. J'en choisis un autre sur la même page, sans nouveau lien |
| Une adresse correcte, remplie par Edge, a été refusée | **Cause probable :** si Edge remplit la case avant que la page soit prête, l'application la croyait vide. Reproduit par l'IA, mais on ne peut pas prouver que c'était mon cas | L'application lit la case dès qu'elle est prête |
| L'erreur restait affichée après ma correction | Elle n'était recalculée qu'au clic sur le bouton | Elle s'efface dès que je modifie la case, dans tous les formulaires |
| « Verrouiller maintenant » ne verrouillait pas, et la fenêtre revenait | Le serveur ne répondait pas : aucune demande n'est arrivée à Supabase. L'application était sans doute arrêtée dans le terminal. L'écran rouvrait l'espace, et l'avertissement cachait l'erreur | L'espace reste masqué, un message le dit, et le verrouillage est redemandé tout seul |

- [x] Contrôles de l'IA : 138 tests automatiques sur 138, lint et construction sans erreur, 99 essais à l'écran sur 99 avec un faux Supabase. Aucun nouveau SQL.

**Décision prise le 25 décembre**

- [x] Durée de connexion : il faudra se reconnecter après avoir fermé le navigateur (choix B). La règle est dans [EXPERIENCE.md](EXPERIENCE.md#composants--comportements).
- [x] Règle construite par l'IA le 26 décembre : le cookie de connexion n'a plus de durée. Aucun SQL ni réglage Supabase.
- [x] Mon Edge rouvre les onglets précédents et garde la connexion. J'ai donc demandé une déconnexion après 30 minutes sans activité, vérifiée par le serveur : construite par l'IA le 26 décembre, sans SQL.
- [x] Contrôles de l'IA : 226 tests automatiques sur 226, lint et construction sans erreur. Essais dans Edge avec un faux Supabase : tous réussis, dont Edge qui restaure la connexion après 31 minutes. Pas de relecture indépendante pour cette partie.
- [x] Mes essais à l'écran du 26 décembre, avec mon vrai projet Supabase : réussis.
- [ ] À revoir à l'occasion : pendant l'essai de l'avertissement, j'ai vu « Rester ouvert ». C'est le bouton de l'espace personnel (après 14 minutes), pas celui de la connexion, « Rester connecté » (après 29 minutes). Ce dernier est vérifié par l'IA seulement.
- [x] Lot validé et accord pour le commit donné le 26 décembre. L'envoi sur GitHub se fait par moi.

**Relecture de la 1.8 (26 décembre)**

- [x] Quatre relecteurs indépendants : 9 points à corriger, 5 reportés, 3 fausses alertes. Le détail est dans le [plan de la story 1.8](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-choisit-un-nouveau-mot-de-passe-par-e-mail-plan.md).
- [x] Les 9 points sont corrigés par l'IA, avec d'abord un test qui montre chaque défaut du code.
- [x] « Verrouiller maintenant » (points 4 à 6), relu par un relecteur indépendant après correction. Première relecture : 10 défauts, dont 3 graves ; 9 corrigés et 1 limite acceptée. Seconde relecture : ces 9 corrections sont confirmées, 6 défauts plus rares trouvés ; 5 corrigés et 1 réduit, noté comme limite. **Ces dernières corrections sont vérifiées par les tests, pas par une troisième relecture.**
- [x] Le script des espaces joue maintenant un collaborateur B contre l'espace de A : 62 « OK » attendus. Celui des demandes de lien : 21 « OK » attendus. Vérifiés par l'IA sur une base locale.
- [x] Contrôles de l'IA : 197 tests automatiques sur 197, lint et construction sans erreur, 103 essais à l'écran avec un faux Supabase, tous réussis. Un essai échouait par moments à cause de son propre déroulement ; corrigé, puis réussi trois fois de suite.
- [x] Les deux scripts, relancés par moi dans Supabase le 26 décembre : 62 lignes « OK » sur 62, et 21 sur 21.
- [x] Mes 4 essais à l'écran, avec mon vrai projet Supabase : réussis.
- [x] Accord pour le commit donné le 26 décembre. L'envoi sur GitHub se fait par moi.

**Limites connues du verrouillage**

Les deux premières sont acceptées par moi le 26 décembre.

- Une très vieille demande de verrouillage peut encore refermer un espace rouvert : il suffit de retaper le code.
- Un code juste, envoyé pendant une panne de plus de 10 secondes, peut ouvrir l'espace dans la base plus tard, pour 15 minutes au plus. Une page rechargée l'afficherait alors.
- Sur une adresse sans « https » (sauf `localhost`), l'ordre des demandes n'est garanti que dans un même onglet.
- À la mise en ligne : vérifier que Vercel arrête bien les demandes abandonnées par le navigateur (réglage à chercher dans leur documentation).

**Reporté : 5 points à ne pas oublier**

| Point | Quand le revoir |
|---|---|
| 1. La réponse à une demande de lien est peut-être plus lente si le compte existe. Non mesuré ; l'inscription dit déjà qu'une adresse a un compte | Plus tard |
| 2. Une demande compte même si aucun e-mail ne part. Une personne qui connaît mon adresse peut bloquer mes demandes pendant une heure | **À revoir avant une vraie mise en ligne** |
| 3. Le message est peu clair si Supabase refuse le mot de passe, ou si le réseau coupe pendant le changement : il faut un nouveau lien | Plus tard |
| 4. Le nettoyage des anciennes demandes n'a pas d'index adapté. Il faudrait une migration 0006 | **À revoir avant une vraie mise en ligne** |
| 5. Le nouvel essai de la page n'a pas de test automatique. Le remplissage par le navigateur en a un depuis le 27 décembre | Plus tard |

## À la fin du sprint

- [x] Les stories prévues, 1.5 à 1.8, sont terminées.
- [x] **Décision du 26 décembre :** la story 1.9, en option, est reportée.
- [x] **Décision du 26 décembre :** les vérifications sont allégées, pour garder du temps pour les documents et l'IA. Les règles sont dans [epics.md](epics.md#vérifications-allégées).

**Ce qui n'a pas été fait dans ce sprint :** les écrans n'ont pas été testés avec le lecteur d'écran NVDA. Ils le seront une seule fois, à la fin de l'application. Le temps passé par story n'a pas été noté et ne le sera plus.

| Story | Date de fin réelle |
|---|---|
| 1.5 | 24 décembre |
| 1.6 | 24 décembre |
| 1.7 | 24 décembre |
| 1.8 | 26 décembre |
