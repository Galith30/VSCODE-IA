# NexaMind AI — Suivi du sprint 3

> **Objectif :** l'équipe ajoute et lit des documents partagés.
> **Fin conseillée :** 3 janvier 2027. C'est un repère : la qualité passe avant.
> **Résultat à montrer :** un texte collé, un fichier TXT, un Markdown et un PDF sont dans la bibliothèque, classés et lisibles.
> **Mis à jour le :** 27 décembre 2026. Les stories 2.1a à 2.3, pour les textes collés, sont terminées : mes 8 essais avec mon vrai projet Supabase sont réussis, et le lot est validé. Le second lot (2.4 et 2.5, les fichiers) aussi : son SQL est lancé, mes 8 essais sont réussis, et le nom d'un fichier refusé reste maintenant affiché. **Le sprint 3 est terminé.**

Les critères de chaque story sont dans [epics.md](epics.md#sprint-3). Les états et les règles de la formation sont les mêmes que dans le [suivi du sprint 1](suivi-sprint-1.md#les-états).

## Les stories

| Story | État | Fiche détaillée |
|---|---|---|
| **2.1a** Ajouter un texte et lire sa page | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-ajoute-un-texte-et-lit-sa-page.md) |
| **2.1b** Voir la liste des documents | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-l-equipe-voit-la-liste-des-documents.md) |
| **2.2** Classer et filtrer les documents | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-classe-et-filtre-les-documents.md) |
| **2.3** Lire un document sans quitter la liste | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-lit-un-document-dans-un-volet.md) |
| **2.4** Importer un fichier TXT ou Markdown | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-importe-un-fichier-texte.md) |
| **2.5** Importer un PDF | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-importe-un-pdf.md) |

La 2.1 était trop grosse : elle est coupée en deux, sans retirer de critère, comme [prévu](epics.md#vos-décisions-du-2026-12-26).

## Second lot : les fichiers (2.4 et 2.5)

### Ce que je devais faire avant de tester

Rien à régler à la main dans Supabase, ni à ajouter dans `.env.local`. La migration crée elle-même l'espace de stockage privé « documents ».

| Dans cet ordre | Résultat |
|---|---|
| 1. Faire relire la [migration des fichiers](../supabase/migrations/0007_fichiers.sql) | Fait |
| 2. La lancer dans le SQL Editor, une seule fois | Lancée par moi le 27 décembre, avec succès |
| 3. Lancer la [vérification des fichiers](../supabase/verifications/0007_fichiers.sql) : « OK » attendu sur 43 lignes. Un collaborateur B s'attaque aux fichiers de A | Lancée par moi le 27 décembre. 43 lignes « OK » sur 43 |
| 4. `npm.cmd run build`, puis `npm.cmd start`. À ne pas sauter : la version construite par l'IA est reliée à son faux Supabase | Fait |

**La migration d'abord :** sans elle, la nouvelle version ne sait plus ouvrir les documents. Elle garde les documents déjà ajoutés.

- [x] Mes 8 essais à l'écran : tous réussis le 27 décembre.
- [x] La correction du fichier refusé, ci-dessous : vérifiée par moi le 27 décembre, avec `Note Word.docx`, `PDF scanné (une image).pdf` et « Retirer ».
- [x] Fiches et textes ajoutés par l'IA : validés.
- [x] Lot validé et accord pour le commit donné le 27 décembre. L'envoi sur GitHub se fait par moi.

### Mes 8 essais

Les fichiers sont dans [docs/exemples-import/](exemples-import/). Tout y est inventé.

| # | Ce que je fais | Ce que je dois voir | Résultat |
|---|---|---|---|
| 1 | « Ajouter un document », « Choisir un fichier », `acceptes/Congés et absences.txt` | Le titre se remplit avec « Congés et absences » | **Réussi** |
| 2 | Je change le titre, je choisis « Ressources humaines », puis « Ajouter le document » | La page du document, avec mon titre et les accents bien lisibles | **Réussi** |
| 3 | Nouveau document : je **glisse** `acceptes/Accueillir un nouveau client.md` dans le cadre, catégorie « Procédures », puis j'ajoute | La page du document avec son texte. Les signes `#` et `*` restent visibles, c'est normal | **Réussi** |
| 4 | Nouveau document : `refuses/Note Word.docx`. Si Windows ne le montre pas, je le glisse dans le cadre | « Ce format n'est pas accepté. Choisissez un fichier PDF, TXT ou Markdown. » | **Réussi** |
| 5 | Au même endroit : `refuses/Trop lourd (21 Mo).txt` | « Ce fichier dépasse 20 Mo. » | **Réussi** |
| 6 | Au même endroit, l'un après l'autre : `PDF scanné`, `PDF abîmé`, `PDF protégé par un mot de passe` | Le scan : « …pas de texte lisible… ». Les deux autres : « Ce PDF n'a pas pu être lu… » | **Réussi** |
| 7 | Au même endroit : `acceptes/Guide de facturation.pdf`, catégorie « Facturation », puis j'ajoute | Le texte des 3 pages, et le bouton « Télécharger le PDF » | **Réussi** |
| 8 | Dans une fenêtre privée, avec un **second compte**, j'ouvre ce document, puis « Télécharger le PDF » | Le PDF d'origine s'enregistre et s'ouvre normalement | **Réussi** |

Un critère n'est pas dans mes essais, l'IA seule l'a vérifié : le refus d'un texte de plus de 500 000 caractères (2.5).

### Ce que j'ai demandé après mes essais, corrigé par l'IA (27 décembre)

| Ce que j'ai vu | Correction |
|---|---|
| Quand un fichier est refusé, son nom disparaît. Avec plusieurs fichiers à importer, on ne sait plus lequel a échoué, et on ne peut pas le montrer à un collègue | Le nom et la taille restent dans le cadre, avec une icône et le mot « Refusé ». La raison reste en dessous. Le nom disparaît avec « Retirer » ou avec un autre fichier |

- [x] Pour tous les refus : format, taille, scan, PDF illisible, texte trop long. Le fichier refusé n'est jamais envoyé et ne remplit pas le titre.
- [x] Contrôles de l'IA après la correction : 281 tests automatiques sur 281, dont 7 nouveaux. Construction et lint sans erreur. Dans Edge, avec un faux Supabase : 55 essais sur 55 pour les fichiers, avec un nom de plus de 200 caractères sur quatre largeurs d'écran, et les 70 essais du premier lot. Le SQL n'a pas changé. Pas de nouvelle relecture indépendante, à ma demande.

### Ce que l'IA a vérifié (27 décembre)

- [x] 274 tests automatiques sur 274. Construction sans erreur. Lint sans erreur, avec le même avertissement qu'au premier lot.
- [x] Les six scripts de vérification SQL, sur une base d'essai locale : « OK » partout, dont 43 sur 43 pour les fichiers. L'IA a aussi abîmé exprès la migration de 5 façons : le script l'a vu à chaque fois.
- [x] 46 essais sur 46 dans Edge pour les fichiers, à la souris, au clavier et en glissant un fichier, avec un faux Supabase : les 3 formats, les refus, un PDF de 19 Mo rendu à l'identique, un second compte, les pannes, et quatre largeurs d'écran. Les 70 essais du premier lot réussissent toujours.
- [x] Une relecture indépendante : rien sur l'accès aux fichiers d'une autre personne. 7 points : 5 corrigés, 2 écartés. Le détail est dans le [plan du lot](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/plan-lot-2-fichiers.md).
- [x] Le vrai stockage de Supabase, que l'IA ne pouvait pas vérifier : mes essais ont réussi.

### À savoir sur les fichiers

- **pdf.js** (`pdfjs-dist` 6.5.438) est ajouté à l'application. Cet outil gratuit de Mozilla lit les PDF dans Firefox. Il était prévu dans [ARCHITECTURE.md](ARCHITECTURE.md#outils-choisis) : le PDF est lu dans le navigateur, et un scan est donc refusé avant l'envoi.
- Le fichier passe par notre serveur, puis va dans Supabase. L'envoi direct viendra avec Vercel (séquence 12).
- Si l'ajout échoue juste après l'envoi du fichier, le fichier reste dans Supabase, mais personne ne peut le lire. Le nettoyage est [reporté](ARCHITECTURE.md#décisions-laissées-aux-lots).
- Un scan qui contient aussi un peu de vrai texte, par exemple un tampon ajouté par l'application du scanner, est accepté avec ce seul texte.
- **Textes ajoutés par l'IA, validés :** « Choisissez un fichier. », « Choisissez un seul fichier à la fois. », « Ce fichier ne contient aucun texte. », « Ce fichier n'a pas pu être lu. Vérifiez qu'il s'ouvre sur votre ordinateur, ou collez le texte. », « La lecture des PDF n'a pas pu démarrer. Vérifiez votre connexion puis réessayez. » et « Impossible de télécharger ce PDF. Vérifiez votre connexion puis réessayez. »

## Premier lot : les textes collés (2.1a à 2.3)

### Ce que je devais faire avant de tester

Aucun réglage Supabase, ni rien à ajouter dans `.env.local`. Seulement ces deux fichiers, dans le SQL Editor :

| Fichier SQL à lancer, dans cet ordre | Date | Résultat |
|---|---|---|
| [Migration des documents](../supabase/migrations/0006_documents.sql), une seule fois | 27 décembre | Lancée par moi, avec succès. |
| [Vérification des documents](../supabase/verifications/0006_documents.sql) : « OK » attendu sur 50 lignes. Un collaborateur B s'attaque aux documents de A | 27 décembre | Lancée par moi. 50 lignes « OK » sur 50. |

- [x] SQL lancé le 27 décembre.
- [x] Mes 8 essais à l'écran, ci-dessous : tous réussis le 27 décembre.
- [x] Fiches et textes ajoutés par l'IA : validés.
- [x] Lot validé et accord pour le commit donné le 27 décembre. L'envoi sur GitHub se fait par moi.

### Ce que l'IA a vérifié (27 décembre)

- [x] 249 tests automatiques sur 249. Construction sans erreur. Lint sans erreur ; un avertissement, dans une ancienne maquette de `docs/`, hors de l'application.
- [x] Les cinq scripts de vérification SQL, sur une base d'essai locale : « OK » sur toutes les lignes, dont 50 sur 50 pour les documents.
- [x] 63 essais à l'écran sur 63 dans Edge, avec un faux Supabase et des comptes inventés : ajout, refus, liste, filtres, volet, pannes, clavier, et quatre largeurs d'écran, du téléphone à l'ordinateur.
- [x] Une relecture indépendante : aucun point sur les droits d'accès. 7 points sur les écrans : 5 corrigés, 1 déjà couvert par les essais, 1 reporté (voir « À savoir »). Le détail est dans le [plan du lot](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/plan-lot-1-bibliotheque.md).

### Mes 8 essais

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

### Ce que j'ai trouvé pendant mes essais, corrigé par l'IA (27 décembre)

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
- On ne peut pas encore modifier (2.6) ni supprimer (2.7) un document, ni ajouter un document personnel (2.8). Mieux vaut donc ajouter seulement des textes et des fichiers d'essai inventés.
- **Un compte qui a ajouté un document ne peut plus être supprimé dans Supabase :** sinon, ses documents partagés disparaîtraient pour toute l'équipe. Pour un compte d'essai, supprimer d'abord ses documents.
- Un texte est limité à 500 000 caractères et un titre à 150.

**Décidé le 27 décembre, pas encore construit :** la fenêtre « Quitter sans enregistrer ? » du formulaire d'ajout, prévue dans [EXPERIENCE.md](EXPERIENCE.md), sera ajoutée avec la 2.6.

## À la fin du sprint

- [x] Les stories prévues, 2.1a à 2.5, sont terminées.

| Story | Date de fin réelle |
|---|---|
| 2.1a | 27 décembre |
| 2.1b | 27 décembre |
| 2.2 | 27 décembre |
| 2.3 | 27 décembre |
| 2.4 | 27 décembre |
| 2.5 | 27 décembre |
