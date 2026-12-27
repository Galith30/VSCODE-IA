# NexaMind AI — Suivi du sprint 3

> **Objectif :** l'équipe ajoute et lit des documents partagés.
> **Fin conseillée :** 3 janvier 2027. C'est un repère : la qualité passe avant.
> **Résultat à montrer :** un texte collé, un fichier TXT, un Markdown et un PDF sont dans la bibliothèque, classés et lisibles.
> **Mis à jour le :** 27 décembre 2026. Les stories 2.1a à 2.3, pour les textes collés, sont terminées : mes 8 essais avec mon vrai projet Supabase sont réussis, et le lot est validé. Il reste les fichiers (2.4 et 2.5).

Les critères de chaque story sont dans [epics.md](epics.md#sprint-3). Les états et les règles de la formation sont les mêmes que dans le [suivi du sprint 1](suivi-sprint-1.md#les-états).

## Les stories

| Story | État | Fiche détaillée |
|---|---|---|
| **2.1a** Ajouter un texte et lire sa page | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-ajoute-un-texte-et-lit-sa-page.md) |
| **2.1b** Voir la liste des documents | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-l-equipe-voit-la-liste-des-documents.md) |
| **2.2** Classer et filtrer les documents | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-classe-et-filtre-les-documents.md) |
| **2.3** Lire un document sans quitter la liste | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-lit-un-document-dans-un-volet.md) |
| **2.4** Importer un fichier TXT ou Markdown | À faire, second lot | — |
| **2.5** Importer un PDF | À faire, second lot | — |

La 2.1 était trop grosse : elle est coupée en deux, sans retirer de critère, comme [prévu](epics.md#vos-décisions-du-2026-12-26).

## Ce que je dois faire avant de tester

Aucun réglage Supabase, ni rien à ajouter dans `.env.local`. Seulement ces deux fichiers, dans le SQL Editor :

| Fichier SQL à lancer, dans cet ordre | Date | Résultat |
|---|---|---|
| [Migration des documents](../supabase/migrations/0006_documents.sql), une seule fois | 27 décembre | Lancée par moi, avec succès. |
| [Vérification des documents](../supabase/verifications/0006_documents.sql) : « OK » attendu sur 50 lignes. Un collaborateur B s'attaque aux documents de A | 27 décembre | Lancée par moi. 50 lignes « OK » sur 50. |

- [x] SQL lancé le 27 décembre.
- [x] Mes 8 essais à l'écran, ci-dessous : tous réussis le 27 décembre.
- [x] Fiches et textes ajoutés par l'IA : validés.
- [x] Lot validé et accord pour le commit donné le 27 décembre. L'envoi sur GitHub se fait par moi.

## Ce que l'IA a vérifié (27 décembre)

- [x] 249 tests automatiques sur 249. Construction sans erreur. Lint sans erreur ; un avertissement, dans une ancienne maquette de `docs/`, hors de l'application.
- [x] Les cinq scripts de vérification SQL, sur une base d'essai locale : « OK » sur toutes les lignes, dont 50 sur 50 pour les documents.
- [x] 63 essais à l'écran sur 63 dans Edge, avec un faux Supabase et des comptes inventés : ajout, refus, liste, filtres, volet, pannes, clavier, et quatre largeurs d'écran, du téléphone à l'ordinateur.
- [x] Une relecture indépendante : aucun point sur les droits d'accès. 7 points sur les écrans : 5 corrigés, 1 déjà couvert par les essais, 1 reporté (voir « À savoir »). Le détail est dans le [plan du lot](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/plan-lot-1-bibliotheque.md).

## Mes 8 essais

Texte à coller, inventé :

```text
Relance d'une facture impayée

1. À J+7, envoyer un e-mail courtois avec la facture en pièce jointe.
2. À J+15, appeler le client et noter sa réponse.
3. À J+30, envoyer une lettre recommandée.
```

| # | Ce que je fais | Ce que je dois voir | Résultat |
|---|---|---|---|
| 1 | « Bibliothèque », « Ajouter un document ». Je mets seulement un titre, puis « Ajouter le document » | Refus : « Le texte est vide. » et « Choisissez une catégorie. ». Le titre est gardé, et « Dossiers clients » n'est pas dans la liste | **Réussi** |
| 2 | Je colle le texte, je choisis « Facturation », j'ajoute 5 mots-clés (un mot, puis Entrée), puis un sixième | La catégorie reste choisie, et le sixième mot est refusé | Bloqué d'abord : la catégorie revenait sur « Choisir… ». **Réussi** après la correction |
| 3 | J'efface le sixième, puis « Ajouter le document » | « Document ajouté. », puis la page du document avec mon nom, la date et mes lignes bien séparées | **Réussi** |
| 4 | Dans une fenêtre privée, j'ouvre la bibliothèque avec un **second compte** | Le document est là, avec le badge « Partagé », le nom de son auteur, et aucun bouton pour le modifier | **Réussi** |
| 5 | Avec ce second compte, je coche « Mes documents seulement », puis « Effacer les filtres » | D'abord aucun document et un message, puis la liste revient. (Si ce compte a déjà ajouté des documents, seuls les siens restent) | **Réussi** |
| 6 | Je choisis « Facturation », puis « Procédures » | Le document apparaît avec la première, pas avec la seconde | **Réussi** |
| 7 | Je clique sur le titre, je lis, puis Échap | Un volet s'ouvre à droite avec le texte complet, puis se ferme au même endroit de la liste | **Réussi** |
| 8 | Je coupe le Wi-Fi, je clique sur le titre, je remets le Wi-Fi, puis « Réessayer » | Une erreur claire (elle peut mettre jusqu'à 15 secondes), puis le texte | **Réussi** |

Deux critères ne sont pas dans mes essais, l'IA seule les a vérifiés : « Afficher plus » au-delà de 20 documents (2.2) et « Ouvrir la page du document » depuis le volet (2.3).

## Ce que j'ai trouvé pendant mes essais, corrigé par l'IA (27 décembre)

| Ce que j'ai vu | Cause | Correction |
|---|---|---|
| Dans « Ajouter un document », la catégorie choisie revenait toujours sur « Choisir… ». Impossible d'ajouter un document | Le navigateur envoie deux signaux : « input », puis « change ». Le formulaire se redessinait au premier, avec l'ancienne valeur, avant que la liste ait transmis mon choix au second | Le formulaire attend maintenant le second signal. Retirer un mot-clé prévient le formulaire directement |

- [x] Cause vérifiée par l'IA avant de corriger : 3 nouveaux tests échouaient, et le défaut était visible dans Edge avec de vraies touches. Ils réussissent après la correction.
- [x] Deux autres tests vérifient que le remplissage par le navigateur marche toujours.
- [x] **Pourquoi les essais de l'IA ne l'avaient pas vu :** son script choisissait la catégorie avec une commande automatique, qui envoie les deux signaux d'un coup. La page n'avait pas le temps de se redessiner entre les deux.
- [x] Nouvel essai de l'IA avec de vrais clics et de vraies touches, sur les deux listes de l'application : 7 sur 7. Son outil ne sait pas cliquer sur une ligne de la liste ouverte : je l'ai vérifié moi-même à l'essai 2, réussi.
- [x] Contrôles après la correction : 254 tests automatiques sur 254, 63 essais à l'écran sur 63, lint et construction sans erreur.
- `jsdom`, un faux navigateur, est ajouté au projet. Il sert seulement aux tests, pas à l'application.

## À savoir

- La liste se met à jour quand on ouvre ou recharge la bibliothèque. Une page déjà ouverte ne change pas toute seule.
- On ne peut pas encore modifier (2.6) ni supprimer (2.7) un document, ni ajouter un document personnel (2.8). Mieux vaut donc ajouter seulement des textes d'essai inventés.
- **Un compte qui a ajouté un document ne peut plus être supprimé dans Supabase :** sinon, ses documents partagés disparaîtraient pour toute l'équipe. Pour un compte d'essai, supprimer d'abord ses documents.
- Un texte est limité à 500 000 caractères et un titre à 150.

**Décidé le 27 décembre, pas encore construit :** la fenêtre « Quitter sans enregistrer ? » du formulaire d'ajout, prévue dans [EXPERIENCE.md](EXPERIENCE.md), sera ajoutée avec la 2.6.
