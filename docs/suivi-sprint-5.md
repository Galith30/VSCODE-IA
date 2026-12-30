# NexaMind AI — Suivi du sprint 5

> **Objectif :** retrouver un document, et garder la bibliothèque en ordre.
> **Fin conseillée :** 8 janvier 2027. C'est un repère : la qualité passe avant.
> **Mis à jour le :** 30 décembre 2026. **Le sprint 5 est terminé, et l'epic 2 aussi.** Les deux lots (2.10 à 2.12, puis 2.13) sont validés : leur SQL est lancé, et mes 8 essais de chaque lot avec mon vrai projet Supabase sont réussis. La suite est le sprint 6 : l'IA.

Les critères de chaque story sont dans [epics.md](epics.md#sprint-5). Les états et les règles de la formation sont les mêmes que dans le [suivi du sprint 1](suivi-sprint-1.md#les-états).

## Les stories

| Story | État | Fiche détaillée |
|---|---|---|
| **2.10** Chercher par mots exacts | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-cherche-par-mots-exacts.md) |
| **2.11** Gérer tous les documents partagés | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-l-administrateur-gere-tous-les-documents-partages.md) |
| **2.12** Gérer les catégories | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-l-administrateur-gere-les-categories.md) |
| **2.13a** Écrire les documents et les jeux de test | **Terminée** | [Documents](demonstration/documents.md), [jeux de test](demonstration/jeux-de-test.md), [fiche](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-les-documents-de-demonstration-sont-ecrits.md) |
| **2.13b** Créer les comptes et charger les documents | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-la-bibliotheque-de-demonstration-est-chargee.md), [plan](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/plan-lot-6-bibliotheque-demonstration.md) |

## Second lot : la bibliothèque de démonstration (2.13)

### Ce que je dois faire, dans cet ordre

Je fais relire chaque fichier SQL avant de le lancer. Pour chacun : je copie **tout** le fichier dans une nouvelle page du SQL Editor, puis « Run ». Aux étapes 5 et 6, Supabase peut signaler une opération « destructive » : c'est attendu, même quand rien n'est supprimé. S'il propose d'activer la RLS sur une table, je choisis de lancer **sans** l'activer : ce sont des tables temporaires.

| # | Où | Ce que je fais | Ce que je dois voir |
|---|---|---|---|
| 1 | Supabase | Lancer la [migration 0012](../supabase/migrations/0012_date_de_modification.sql), une seule fois | « Success » |
| 2 | Supabase | Lancer la [vérification 0012](../supabase/verifications/0012_date_de_modification.sql) | « OK » sur 25 lignes |
| 3 | Mon ordinateur | Fermer le terminal de l'application (icône corbeille), en ouvrir un nouveau, puis `npm.cmd start`. La nouvelle version est déjà construite par l'IA | L'application s'ouvre |
| 4 | Application, fenêtre privée | Créer le compte prénom « Léa », nom « Moreau », puis son espace personnel avec un code. Me déconnecter. Même chose pour « Karim », « Benali » | Deux espaces ouverts l'un après l'autre |
| 5 | Supabase | Lancer le [nettoyage](../supabase/operations/supprimer-essais.sql) **tel quel** | « RIEN N'EST SUPPRIMÉ », la liste, puis mes 3 comptes gardés. Je lis tout |
| 6 | Supabase | Si la liste me convient : dans le SQL Editor, à la ligne « ICI », remplacer `MONTRER` par `SUPPRIMER`, puis relancer. C'est définitif | « SUPPRIMÉ », et la liste des fichiers à effacer. **Je remets aussitôt `MONTRER`** |
| 7 | Supabase, écran Storage | Espace « documents » : effacer les fichiers de cette liste. Le premier morceau du nom est le dossier. Pour revoir la liste : relancer le nettoyage avec `MONTRER` | Ces fichiers n'y sont plus |
| 8 | Supabase | Lancer le [chargement](../supabase/operations/charger-demonstration.sql) | 20 lignes « Ajouté » |
| 9 | Supabase | Lancer la [vérification de la démonstration](../supabase/verifications/demonstration.sql) | « OK » sur 20 lignes |
| 10 | Supabase | Relancer le chargement (étape 8) | 20 lignes « Remis à l'état de départ » : aucun doublon |

- **Étape 4 :** je choisis les adresses, les mots de passe et les codes, et je les garde hors de Git. Supabase refuse les adresses en `example.com`. Si un compte « Léa Moreau » ou « Karim Benali » existe déjà, je le garde au lieu d'en créer un second : ses documents d'essai partiront à l'étape 6.
- **Si un message commence par « Rien n'est chargé » ou « Rien n'est supprimé »,** il dit quoi corriger. Pour toute autre erreur, je m'arrête et je la montre à l'IA avant de relancer.
- **L'étape 6 supprime tous les documents** autres que les 20 de démonstration, et tous les comptes autres que les trois gardés. Mon compte et mon espace restent. Les catégories et les réglages ne changent pas.

- [x] Étapes 1 et 2 faites le 29 décembre : « Success », puis « OK » sur 25 lignes.
- [x] Étapes 3 à 10 faites : nettoyage et chargement réussis, Storage vide, « OK » sur 20 lignes.
- [x] Mes 8 essais, ci-dessous : tous réussis.
- [x] Lot validé et accord pour le commit, le 30 décembre.

### Mes 8 essais

Une fenêtre normale pour Léa, une fenêtre privée pour Karim, puis pour l'administrateur (mon compte).

| # | Ce que je fais | Ce que je dois voir | Résultat |
|---|---|---|---|
| 1 | Karim, dont le compte est tout neuf, ouvre la bibliothèque | 18 documents partagés, dans 5 catégories, et aucun dossier personnel | Réussi |
| 2 | Léa ouvre son espace avec son code et cherche « Brivelune » | Son dossier « Atelier Brivelune », et lui seul | Réussi |
| 3 | Léa copie l'adresse de ce dossier. Karim, son espace ouvert, l'ouvre dans sa fenêtre | « Page introuvable » | Réussi |
| 4 | Karim cherche « Quillembel », puis « ébénisterie », dans « Documents partagés » et dans son espace | Aucun résultat, à chaque fois | Réussi |
| 5 | L'administrateur cherche « Kelvaro » dans « Documents partagés », puis ouvre l'adresse du dossier de Léa | Aucun résultat, puis « Page introuvable » | Réussi |
| 6 | Léa cherche « acompte », puis « télétravail » | « acompte » : la procédure de facturation des clients indépendants en premier, puis « Accueillir un nouveau client ». « télétravail » : les règles du télétravail. Les mots sont surlignés | Réussi |
| 7 | Karim change un mot de sa « FAQ des nouveaux arrivants », puis revient à la liste | « Modifié le », avec la date du jour, à côté de la date d'ajout. Rien sur un document jamais modifié | Réussi |
| 8 | Je relance le chargement dans Supabase, puis j'actualise la bibliothèque | Toujours 18 documents. La FAQ a retrouvé son texte, sans « Modifié le » | Réussi |

### Pour la base de démonstration, plus tard (story 2.14)

Le même chargement, sans le nettoyage : toutes les migrations, puis les comptes « Sophie Martin », « Léa Moreau » et « Karim Benali » créés à l'écran, le rôle donné à Sophie avec [donner-role-administrateur.sql](../supabase/operations/donner-role-administrateur.sql), les espaces de Léa et de Karim, le chargement, puis sa vérification.

### Ce que l'IA a vérifié (29 décembre)

- [x] 357 tests automatiques sur 357. Types et lint sans erreur, avec le même avertissement qu'aux lots précédents. Construction sans erreur.
- [x] Les onze scripts de vérification SQL et celui de la démonstration, sur une base d'essai locale : « OK » partout, dont 25 sur 25 et 20 sur 20 pour ce lot.
- [x] Les deux scripts, sur la même base : `MONTRER` ne change rien ; `SUPPRIMER` garde les trois comptes, les espaces et les catégories ; un compte absent ou en double arrête tout ; un second chargement ne crée aucun doublon.
- [x] Un test compare les 20 textes validés à ceux du script de chargement : ils sont identiques.
- [x] Une relecture indépendante : aucune fuite et aucune suppression dangereuse. 5 remarques, toutes corrigées. Le détail est dans le [plan du lot](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/plan-lot-6-bibliotheque-demonstration.md).
- [x] Le vrai Supabase et l'affichage dans un navigateur, que l'IA n'a pas essayés pour ce lot : confirmés par mon SQL et par mes 8 essais.

### À savoir

- Ici, les documents de l'administrateur portent le nom de mon compte. Leurs textes parlent de « Sophie Martin ».
- Relancer le chargement efface mes changements sur ces 20 documents, et sur eux seulement.
- Le nettoyage n'affiche pas le titre des dossiers personnels, même les miens. Il affiche les adresses e-mail des comptes : ce résultat ne va pas dans Git.
- Les listes montrent la date de modification, sans le nom. La page du document montre les deux, comme avant. L'ordre des listes ne change pas : toujours la date d'ajout.
- Le [document piégé](demonstration/jeux-de-test.md#le-document-piégé) n'est pas dans la bibliothèque. Il servira à la story 4.13.

## Premier lot : chercher et administrer (2.10 à 2.12)

### Ce que je dois faire avant de tester

Rien à régler à la main dans Supabase, ni à ajouter dans `.env.local`.

| Dans cet ordre | Résultat |
|---|---|
| 1. Faire relire la [migration « recherche et administration »](../supabase/migrations/0011_recherche_administration.sql) | Fait, avant de la lancer |
| 2. La lancer dans le SQL Editor, une seule fois. Si Supabase signale une opération « destructive », c'est attendu : elle remplace deux règles d'accès et un index | Lancée par moi, avec succès |
| 3. Lancer la [vérification « recherche et administration »](../supabase/verifications/0011_recherche_administration.sql) : « OK » attendu sur 121 lignes. B, puis l'administrateur, s'attaquent aux dossiers personnels de A | Lancée par moi. 121 lignes « OK » sur 121 |
| 4. `npm.cmd run build`, puis `npm.cmd start` | Fait |

**La migration d'abord :** sans elle, la nouvelle version n'ouvre plus les documents et la recherche affiche une erreur. La version d'avant, elle, marche encore après la migration. Les documents, les catégories et les fichiers déjà ajoutés ne changent pas.

- [x] Mes 8 essais à l'écran, ci-dessous : tous réussis.
- [x] Les trois fiches et les textes ajoutés par l'IA : validés.
- [x] Lot validé et accord pour le commit.

### Mes 8 essais

Il faut deux comptes : l'administrateur, et un collaborateur dans une fenêtre privée. Le collaborateur a au moins un PDF partagé et un dossier client personnel.

| # | Ce que je fais | Ce que je dois voir | Résultat |
|---|---|---|---|
| 1 | Bibliothèque : je cherche un mot d'un de mes documents, sans accent et au pluriel, puis Entrée. Exemple : « procedures » | Le bon document, avec un passage de son texte. Le mot trouvé est surligné, dans le titre, les mots-clés ou le passage | Réussi |
| 2 | Je choisis une catégorie où ce document n'est pas, puis « Effacer les filtres » | « Aucun document ne correspond à « … » ». Puis toute la liste revient | Réussi |
| 3 | Collaborateur : j'ouvre mon espace et je cherche un mot de mon dossier client. Je verrouille, puis je rouvre | Le dossier est trouvé. L'adresse de la page ne contient pas le mot. Après réouverture, le champ est vide | Réussi |
| 4 | Je cherche ce même mot dans « Documents partagés », avec le collaborateur, puis avec l'administrateur | Aucun résultat, pour les deux | Réussi |
| 5 | Administrateur : Administration › Documents partagés, « Modifier » sur le PDF du collaborateur. Je remplace le fichier et j'enregistre | « Modifié par », mon nom et la date. L'auteur n'a pas changé. Dans Storage, l'ancien fichier n'y est plus | Réussi |
| 6 | « Changer de catégorie » sur ce document, puis « Supprimer » | « Catégorie modifiée. », puis « Document supprimé. ». Le collaborateur ne le voit plus, et le fichier n'est plus dans Storage | Réussi |
| 7 | Onglet « Catégories » : j'en crée une, je la renomme, j'essaie un nom déjà pris, puis je la supprime. J'essaie aussi de supprimer une catégorie qui contient des documents | « Cette catégorie existe déjà. ». La catégorie pleine est refusée. « Dossiers clients » n'a ni nombre, ni bouton | Réussi |
| 8 | Collaborateur : j'ajoute `/admin`, puis `/admin/categories` à l'adresse du site | « Page introuvable » | Réussi |

### Ce que la recherche trouve, et ce qu'elle ne trouve pas

Elle lit le titre, les mots-clés et tout le texte. Un document doit contenir **tous** les mots tapés, dans n'importe quel ordre.

| Elle trouve | Exemple |
|---|---|
| Sans tenir compte des accents ni des majuscules | « conge » trouve « Congés » |
| Le singulier et le pluriel, dans les deux sens, même en « -aux » | « facture » et « factures », « crédit » et « crédits », « travail » et « travaux », « employée » et « employés » |
| Souvent, les mots de la même famille | « facturer » trouve « facturation » |

| Elle ne trouve pas | Exemple |
|---|---|
| Un mot de même sens | « congé » ne trouve pas « vacances ». Ce sera la recherche par le sens, avec l'IA |
| Certaines familles de mots | « salaire » ne trouve pas « salarié », « vendre » ne trouve pas « vente » |
| Un début de mot | « factu » ne trouve pas « facture » |
| Une faute de frappe | « factrue » |
| Les tout petits mots seuls | « le », « de », « à » |

Parfois, elle trouve un peu trop : sans les accents, « marche » et « marché », ou « poste » et « post », sont le même mot.

### Ce que l'IA a vérifié (29 décembre)

- [x] 350 tests automatiques sur 350. Construction sans erreur. Lint sans erreur, avec le même avertissement qu'aux lots précédents.
- [x] Les dix scripts de vérification SQL, sur une base d'essai locale : « OK » partout, dont 121 sur 121 pour ce lot. Les scripts 0006 à 0010 sont adaptés : ils marchent avant et après cette migration.
- [x] L'IA a aussi abîmé exprès la migration de 42 façons. Le script en voit 40. Les 2 autres ne donnent aucun accès : les règles de lecture les bloquent déjà.
- [x] 432 essais sur 432 dans Edge, à la souris et au clavier, avec un faux Supabase : 98 pour ce lot, et 334 pour les lots précédents. Les écrans de ce lot tiennent sur 768, 390 et 320 pixels de large.
- [x] Une relecture indépendante : aucun accès possible à un dossier personnel d'une autre personne. 5 remarques, toutes corrigées. Exemples : « élus » ne trouvait pas « élu », et un mot trouvé dans le titre n'était pas surligné. Le détail est dans le [plan du lot](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/plan-lot-5-recherche-administration.md).
- [x] Le vrai Supabase, que l'IA n'a pas utilisé : confirmé par mon SQL et par mes 8 essais.

### À savoir

- Les résultats qui ont le mot dans leur titre ou leurs mots-clés viennent d'abord, puis les plus récents.
- Dans l'espace personnel, les mots cherchés ne vont pas dans l'adresse de la page : le nom d'un client y resterait après le verrouillage. Après un rechargement, la recherche est donc à refaire.
- « Modifié par » s'affiche aussi quand l'auteur change son propre document. Les modifications faites avant cette migration ne sont pas connues.
- L'administrateur a « Modifier » et « Supprimer » sur les documents partagés dans la bibliothèque aussi. « Changer de catégorie » est seulement dans l'administration.
- Le passage montré est cherché dans les 200 000 premiers caractères du texte (environ 70 pages), et pendant 3 secondes au plus pour toute la recherche. Au-delà, le document est trouvé quand même, avec un autre passage ou sans passage.
- Si deux personnes changent le même document en même temps, le dernier enregistrement gagne, comme avant.
- **Textes ajoutés par l'IA, validés :** « Rechercher un mot… », « Aucun document ne correspond à « … » », « Aucun dossier ne correspond à « … » », « Essayez un autre mot, ou moins de mots. », « Essayez un autre mot, ou effacez les filtres. », « Effacer la recherche », « Impossible de chercher pour le moment. Vérifiez votre connexion puis réessayez. », « Réservée aux documents personnels », « Nom de la catégorie », « « … » contient des documents », « Voir ces documents », « Elle ne contient aucun document. Cette action est définitive. », « Un document vient d'arriver dans cette catégorie. Déplacez-le d'abord. », « Catégorie ajoutée. », « Catégorie renommée. », « Catégorie supprimée. » et « Impossible d'enregistrer. Vérifiez votre connexion puis réessayez. »
