# NexaMind AI — Suivi du sprint 4

> **Objectif :** chacun gère ses documents, partagés ou personnels.
> **Fin conseillée :** 5 janvier 2027. C'est un repère : la qualité passe avant.
> **Résultat à montrer :** un dossier client personnel reste invisible pour un second compte.
> **Mis à jour le :** 29 décembre 2026. **Le sprint 4 est terminé.** Les deux lots (2.6 et 2.7, puis 2.8 et 2.9) et le petit lot de retours d'essais sont validés : tout le SQL est lancé, et tous mes essais avec mon vrai projet Supabase sont réussis. La suite : le sprint 5, qui commence par la 2.10.

Les critères de chaque story sont dans [epics.md](epics.md#sprint-4). Les états et les règles de la formation sont les mêmes que dans le [suivi du sprint 1](suivi-sprint-1.md#les-états).

## Les stories

| Story | État | Fiche détaillée |
|---|---|---|
| **2.6** Modifier ses documents partagés | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-modifie-ses-documents-partages.md) |
| **2.7** Supprimer ses documents partagés | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-supprime-ses-documents-partages.md) |
| **Retours d'essais** Télécharger, retrouver et remplacer plus facilement | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-retours-d-essais-avant-les-documents-personnels.md) |
| **2.8** Ranger un dossier client dans son espace | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-range-un-dossier-client-dans-son-espace.md) |
| **2.9** Gérer ses dossiers personnels | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-gere-ses-dossiers-clients.md) |

## Premier lot : modifier et supprimer (2.6 et 2.7)

### Ce que je devais faire avant de tester

Rien à régler à la main dans Supabase, ni à ajouter dans `.env.local`.

| Dans cet ordre | Résultat |
|---|---|
| 1. Faire relire la [migration « modifier et supprimer »](../supabase/migrations/0008_modifier_supprimer.sql) | Fait, avant de la lancer, par un second assistant IA |
| 2. La lancer dans le SQL Editor, une seule fois | Lancée par moi le 27 décembre, avec succès |
| 3. Lancer la [vérification « modifier et supprimer »](../supabase/verifications/0008_modifier_supprimer.sql) : « OK » attendu sur 58 lignes. Un collaborateur B s'attaque aux documents et aux fichiers de A | Lancée par moi le 27 décembre. 58 lignes « OK » sur 58 |
| 4. `npm.cmd run build`, puis `npm.cmd start`. À ne pas sauter : la version construite par l'IA est reliée à son faux Supabase | Fait |

**La migration d'abord :** sans elle, la nouvelle version n'affiche plus les documents. La version d'avant, elle, marche encore après la migration. Les documents déjà ajoutés sont gardés.

- [x] Mes 8 essais à l'écran, ci-dessous : tous réussis le 28 décembre.
- [x] Fiches et textes ajoutés par l'IA : validés.
- [x] Lot validé et accord pour le commit donné le 28 décembre. L'envoi sur GitHub se fait par moi.

### Mes 8 essais

Il faut un document à moi, avec un PDF : au besoin, j'ajoute `acceptes/Guide de facturation.pdf`, dans [docs/exemples-import/](exemples-import/).

| # | Ce que je fais | Ce que je dois voir | Résultat |
|---|---|---|---|
| 1 | Dans la bibliothèque, « Modifier » sur mon PDF. Je change le titre et la catégorie, puis « Enregistrer les modifications » | « Modifications enregistrées. », puis la page du document avec le nouveau titre et la nouvelle catégorie | **Réussi** |
| 2 | « Modifier » encore, « Remplacer le fichier », `acceptes/Congés et absences.txt`, puis j'enregistre | Le texte des congés remplace l'ancien, et « Télécharger le PDF » a disparu | **Réussi** |
| 3 | Dans Supabase : Storage, espace « documents », mon dossier | L'ancien PDF n'y est plus. Le nouveau fichier, en `.txt`, y est | **Réussi** |
| 4 | « Modifier », je change le titre sans enregistrer, puis je clique sur la **flèche Retour** du navigateur. « Rester sur la page », puis « Annuler » et « Quitter » | À chaque départ : « Quitter sans enregistrer ? ». Si je reste, mon titre est gardé. Si je quitte, rien n'a changé | **Réussi** |
| 5 | « Ajouter un document », je tape un titre, puis je clique sur « Bibliothèque » dans le menu | La même fenêtre | **Réussi** |
| 6 | Dans une fenêtre privée, avec un **second compte**, j'ouvre mon document. Puis j'ajoute `/modifier` à la fin de son adresse | La nouvelle version, sans « Modifier » ni « Supprimer ». Puis « Page introuvable » | **Réussi** |
| 7 | Avec mon compte, « Supprimer » sur ce document, puis « Annuler » | La fenêtre nomme le document. Après « Annuler », il est toujours là | **Réussi** |
| 8 | « Supprimer » encore, et je confirme. Puis je recharge la page du second compte et je regarde dans Storage | « Document supprimé. ». Le second compte voit « Page introuvable ». Le fichier n'est plus dans Storage | **Réussi** |

### Ce que l'IA a vérifié (27 décembre)

- [x] 307 tests automatiques sur 307, dont 26 nouveaux. Construction sans erreur. Lint sans erreur, avec le même avertissement qu'aux lots précédents.
- [x] Les sept scripts de vérification SQL, sur une base d'essai locale : « OK » partout, dont 58 sur 58 pour ce lot. L'IA a aussi abîmé exprès la migration de 10 façons : le script l'a vu à chaque fois. Ceux des documents et des fichiers sont adaptés : ils marchent avant et après la migration.
- [x] 78 essais sur 78 dans Edge pour ce lot, à la souris et au clavier, avec un faux Supabase : modifier, remplacer un fichier, supprimer, quitter (menu, « Annuler », flèche Retour, recharger, se déconnecter), un second compte, les pannes, un document disparu entre-temps, et quatre largeurs d'écran. Les 125 essais du sprint 3 réussissent toujours.
- [x] Deux défauts trouvés par ces essais, corrigés : deux formulaires gardés en mémoire portaient les mêmes identifiants, et « Document supprimé. » s'affichait derrière la fenêtre encore ouverte.
- [x] Une relecture indépendante : aucun moyen trouvé de modifier ou de supprimer le document ou le fichier d'une autre personne. 5 points : 4 corrigés, 1 reporté (voir « À savoir »). Le détail est dans le [plan du lot](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/plan-lot-3-modifier-supprimer.md).
- [x] Le vrai stockage de Supabase, que l'IA ne pouvait pas vérifier : mes essais 3 et 8 ont réussi.

### À savoir

- **Fermer ou recharger l'onglet** avec une saisie en cours : c'est le navigateur qui demande, avec ses propres mots. Aucun site ne peut les changer.
- **Deux Retour très rapides** peuvent passer sans question : le navigateur l'impose, pour qu'un site ne retienne personne. Un navigateur ancien ne demande rien pour la flèche Retour ; les autres départs restent protégés.
- **Pendant l'enregistrement,** on peut partir sans question : la demande est déjà partie, et elle aboutit.
- **La déconnexion après 30 minutes sans activité** n'est jamais retenue par la fenêtre : la saisie en cours est alors perdue.
- Un document collé reste un texte, et un document importé reste un fichier : on remplace le fichier, on ne passe pas de l'un à l'autre.
- Si l'effacement d'un ancien fichier échoue, il reste dans Supabase, mais personne ne peut plus le lire. L'échec est noté dans les traces du serveur, sans le nom du fichier. Le nettoyage est [reporté](ARCHITECTURE.md#décisions-laissées-aux-lots).
- Un lien de téléchargement déjà ouvert ne sert plus : il dure quelques instants, et le fichier n'existe plus.
- Une page déjà ouverte chez un collègue ne change pas toute seule : il voit la nouvelle version en ouvrant ou en rechargeant la page.
- **Textes ajoutés par l'IA, validés :** « Modifier un document », « Enregistrer les modifications », « Modifications enregistrées. », « Impossible d'enregistrer les modifications. Vérifiez votre connexion puis réessayez. », « Le serveur ne répond pas. Vos modifications sont peut-être déjà enregistrées. Réessayez. », « Fichier actuel : PDF », « Pour le remplacer, glissez un nouveau fichier ici ou choisissez-le. », « Remplacer le fichier », « Le fichier actuel sera remplacé à l'enregistrement. », « Toute l'équipe peut lire ce document. », « Suppression… » et « Impossible de supprimer ce document. Vérifiez votre connexion puis réessayez. »

**Proposé, pas construit :** effacer le fichier quand un *ajout* échoue juste après l'envoi. Le droit nécessaire existe maintenant.

## Petit lot : mes retours d'essais, avant la 2.8

### Ce que je dois faire avant de tester

| Dans cet ordre | Résultat |
|---|---|
| 1. Faire relire la [migration « nom du fichier »](../supabase/migrations/0009_nom_fichier.sql) | Fait, avant de la lancer |
| 2. La lancer dans le SQL Editor, une seule fois | Lancée par moi, avec succès |
| 3. Lancer la [vérification « nom du fichier »](../supabase/verifications/0009_nom_fichier.sql) : « OK » attendu sur 27 lignes. Un collaborateur B s'attaque au document de A | Lancée par moi. 27 lignes « OK » sur 27 |
| 4. `npm.cmd run build`, puis `npm.cmd start`. À ne pas sauter : la version construite par l'IA est reliée à son faux Supabase | Fait |

**La migration d'abord :** sans elle, la nouvelle version n'affiche plus les documents. La version d'avant, elle, marche encore après la migration. Les documents déjà ajoutés sont gardés.

- [x] Mes 6 essais à l'écran, ci-dessous : tous réussis le 28 décembre.
- [x] Fiche et textes ajoutés par l'IA : validés.
- [x] Lot validé et accord pour le commit donné le 28 décembre. L'envoi sur GitHub se fait par moi.

### Mes 6 essais

| # | Ce que je fais | Ce que je dois voir | Résultat |
|---|---|---|---|
| 1 | J'ajoute `acceptes/Congés et absences.txt`, dans [docs/exemples-import/](exemples-import/), avec un autre titre. Dans la liste, je clique sur « Télécharger » | La liste indique « TXT ». Le fichier reçu s'appelle « Congés et absences.txt » | **Réussi** |
| 2 | Dans une fenêtre privée, avec un **second compte**, je télécharge ce document, puis un texte collé | Les deux arrivent, le texte collé en `.txt`. Ni « Modifier » ni « Supprimer » | **Réussi** |
| 3 | Avec mon compte, « Modifier » sur ce document, puis « Remplacer le fichier » par `acceptes/Guide de facturation.pdf` | D'abord « Fichier actuel : Congés et absences.txt ». Puis le titre devient « Guide de facturation », avec un message | **Réussi** |
| 4 | « Reprendre l'ancien titre », puis j'enregistre et je télécharge | L'ancien titre est revenu. Le fichier reçu s'appelle « Guide de facturation.pdf » | **Réussi** |
| 5 | Dans la liste, je clique sur « Partagé », puis sur une catégorie | « Partagé » ne fait rien. La catégorie filtre la liste | **Réussi** |
| 6 | Sur téléphone (ou fenêtre très étroite), je touche « Verrouillé » en haut, je tape mon code, puis je touche « Ouvert » | La fenêtre du code, puis mon espace personnel. Les boutons des documents tiennent dans l'écran | **Réussi** |

### Ce que l'IA a vérifié (28 décembre)

- [x] 314 tests automatiques sur 314. Construction sans erreur. Lint sans erreur, avec le même avertissement qu'aux lots précédents.
- [x] Les huit scripts de vérification SQL, sur une base d'essai locale : « OK » partout, dont 27 sur 27 pour ce lot. L'IA a aussi abîmé exprès la migration de 8 façons : le script l'a vu à chaque fois. Les scripts 0006 et 0008 sont adaptés : ils marchent avant et après cette migration.
- [x] 240 essais sur 240 dans Edge, à la souris et au clavier, avec un faux Supabase : 36 pour ce lot, et ceux des lots précédents. Les boutons tiennent sur des écrans de 768, 390 et 320 pixels de large.
- [x] Une relecture indépendante : aucune faille trouvée. 5 petits défauts, tous corrigés : par exemple, le message sur le titre pouvait rester affiché après « Retirer ».
- [x] Le téléchargement avec le vrai stockage de Supabase, que l'IA ne pouvait pas vérifier : confirmé par mes essais.

### À savoir

- Les documents ajoutés avant ce lot n'ont pas de nom enregistré : leur titre sert de nom. En remplaçant leur fichier, le nouveau nom est gardé.
- « Partagé » a perdu son fond et son bord partout : dans la liste, dans le volet et sur la page.
- **Textes ajoutés par l'IA, validés :** « Le titre a pris le nom du nouveau fichier. » et « Impossible de télécharger ce document. Vérifiez votre connexion puis réessayez. »

### À noter pour la 2.8

« Télécharger », le format, le nom d'origine et le titre qui suit le nouveau fichier s'appliqueront aussi aux documents personnels, quand l'espace est ouvert.

## Second lot : les dossiers clients personnels (2.8 et 2.9)

### Ce que je dois faire avant de tester

Rien à régler à la main dans Supabase, ni à ajouter dans `.env.local`.

| Dans cet ordre | Résultat |
|---|---|
| 1. Faire relire la [migration « documents personnels »](../supabase/migrations/0010_documents_personnels.sql) | Fait, avant de la lancer |
| 2. La lancer dans le SQL Editor, une seule fois. Si Supabase signale une opération « destructive », c'est attendu : elle remplace les anciennes règles et recrée une colonne calculée | Lancée par moi, avec succès |
| 3. Lancer la [vérification « documents personnels »](../supabase/verifications/0010_documents_personnels.sql) : « OK » attendu sur 95 lignes. Un collaborateur B, puis un administrateur, s'attaquent aux dossiers de A | Lancée par moi. 95 lignes « OK » sur 95 |
| 4. `npm.cmd run build`, puis `npm.cmd start`. À ne pas sauter : la version construite par l'IA est reliée à son faux Supabase | Fait, avec la correction ci-dessous |

**La migration d'abord :** sans elle, l'espace personnel de la nouvelle version affiche une erreur. La version d'avant, elle, marche encore après la migration. Les documents déjà ajoutés sont gardés et ne changent pas.

- [x] Mes 8 essais à l'écran, ci-dessous : tous réussis. L'essai 5 avait montré un défaut : corrigé, puis refait avec succès le 29 décembre, avec les 3 essais de la correction.
- [x] Fiches et textes ajoutés par l'IA : validés.
- [x] Lot validé et accord pour le commit donné le 29 décembre. L'envoi sur GitHub se fait par moi.

### Mes 8 essais

Il faut deux comptes, chacun dans son navigateur ou sa fenêtre privée. Les dossiers restent fictifs. Les fichiers sont dans [docs/exemples-import/](exemples-import/), dossier `acceptes`.

| # | Ce que je fais | Ce que je dois voir | Résultat |
|---|---|---|---|
| 1 | Dans « Mon espace personnel », ouvert : « Ajouter un dossier client », `Guide de facturation.pdf`, puis « Ajouter le document » | « Personnel » est déjà choisi, et la catégorie est « Dossiers clients ». La page du dossier porte « Personnel », avec le cadenas | **Réussi** |
| 2 | « Télécharger », puis je copie l'adresse de la page | Le fichier s'appelle « Guide de facturation.pdf ». L'onglet du navigateur affiche « Dossier client », sans le titre | **Réussi** |
| 3 | « Verrouiller », puis je recharge la page et je tape mon code | Le code est demandé, sans titre ni nombre. Puis le dossier s'affiche | **Réussi** |
| 4 | Avec le **second compte**, son propre espace ouvert, j'ouvre l'adresse copiée | « Page introuvable ». Rien non plus dans sa bibliothèque, ni dans son espace | **Réussi** |
| 5 | Espace verrouillé, « Ajouter un document », puis je choisis « Personnel ». Je ferme la fenêtre, puis je recommence avec mon code | Fenêtre fermée : le choix reste « Partagé ». Bon code : « Personnel » est choisi | **Réussi** le 29 décembre, après la correction |
| 6 | « Modifier » sur mon dossier : je change le titre sans enregistrer, puis je clique sur « Verrouiller » dans le menu. Je tape mon code | La saisie disparaît. Après le code, elle revient, avec mon nouveau titre | **Réussi** |
| 7 | J'enregistre, puis « Modifier » encore et « Remplacer le fichier » par `Congés et absences.txt` | Aucun choix de visibilité, mais « Un document personnel ne peut jamais être partagé. » Le dossier montre le nouveau texte | **Réussi** |
| 8 | « Supprimer », et je confirme. Je regarde dans Storage | « Document supprimé. », puis mon espace. Les deux fichiers ne sont plus dans Storage | **Réussi** |

### Correction : « Partagé » coché en venant de mon espace

**Ce que j'ai vu :** en cliquant sur « Ajouter un dossier client », « Partagé » était parfois coché, après un choix « Partagé » fait lors d'une visite précédente.

**Ce que l'IA a reproduit :** choisir « Partagé », quitter, puis revenir avec la flèche Retour ou Suivant du navigateur. Next.js garde le formulaire quitté, avec son ancien choix. **Ce qu'elle n'a pas reproduit à l'écran :** le même défaut en cliquant sur le lien, malgré un serveur ralenti et des parcours au hasard. Ce cas est protégé quand même, et vérifié par un test qui imite Next.js.

**La règle, confirmée par moi le 29 décembre :**

- À l'ajout, je choisis librement « Partagé » ou « Personnel », même depuis mon espace. Une fois enregistré, un dossier personnel ne peut plus jamais être partagé.
- Depuis l'espace, « Personnel » est coché ; depuis la bibliothèque, « Partagé ». Retour, Suivant et F5 suivent la même règle.
- Chaque lien dit d'où l'on vient (`?visibilite=personnel` ou `?visibilite=partage`). Si l'adresse ne le dit pas, rien n'est coché, et l'ajout demande de choisir.
- Le formulaire n'est pas montré tant qu'il ne correspond pas à l'adresse.
- Un envoi interrompu, quitté avant la réponse, garde sa saisie et son choix.

| # | Ce que je fais | Ce que je dois voir | Résultat |
|---|---|---|---|
| A | Espace ouvert, « Ajouter un dossier client », je choisis « Partagé », « Annuler ». Je retourne dans mon espace et je recommence, 3 fois | « Personnel » est coché à chaque arrivée | **Réussi** |
| B | « Ajouter un dossier client », je choisis « Partagé », flèche Retour, puis flèche Suivant | « Personnel » est coché | **Réussi** |
| C | Je tape `localhost:3000/documents/nouveau` dans la barre d'adresse, puis « Ajouter le document » | Rien n'est coché. « Choisissez « Partagé » ou « Personnel ». » | **Réussi** |

**Textes ajoutés, validés :** « Choisissez qui pourra lire ce document. », « Choisissez « Partagé » ou « Personnel ». » et « Collez ici le texte. »

### Ce que l'IA a vérifié (28 décembre)

- [x] 339 tests automatiques sur 339, dont 5 pour la correction. Les deux tests du défaut échouaient avant. Construction sans erreur. Lint sans erreur, avec le même avertissement qu'aux lots précédents.
- [x] Les neuf scripts de vérification SQL, sur une base d'essai locale : « OK » partout, dont 95 sur 95 pour ce lot. L'IA a aussi abîmé exprès la migration de 20 façons. Le script en a d'abord raté 3 : il a été complété, et les voit toutes. Le script 0006 est adapté.
- [x] 334 essais sur 334 dans Edge, à la souris et au clavier, avec un faux Supabase : 54 pour ce lot, 40 pour la correction, et 240 pour les lots précédents.
- [x] Une relecture indépendante. Aucun accès possible à un titre, un texte ou un fichier d'une autre personne. 6 remarques, dont 5 corrigées. La plus importante : en interrogeant Supabase sans l'application, un collègue aurait pu estimer le nombre total de dossiers personnels de l'équipe. La sixième, le lien de téléchargement, est expliquée ci-dessous.
- [x] Le vrai Supabase, que l'IA n'a pas utilisé : confirmé par mes essais, correction comprise.

### À savoir

- **Un lien de téléchargement déjà ouvert** marche encore jusqu'à 60 secondes après le verrouillage. En appelant Supabase sans l'application, je pourrais créer un lien plus long vers mon propre fichier : c'est noté, à revoir avant une vraie mise en ligne. Un fichier déjà téléchargé reste sur l'ordinateur.
- **Recharger ou fermer l'onglet** pendant que la saisie est masquée la perd, après la question du navigateur. C'est voulu : un dossier personnel n'est jamais enregistré dans le navigateur. La déconnexion après 30 minutes sans activité la perd aussi.
- **Dans Supabase,** la personne qui gère le projet peut toujours lire la base et les fichiers. La règle protège contre les utilisateurs de l'application, administrateur compris.
- **Pendant l'envoi d'un dossier,** si l'espace se verrouille avant la fin, rien n'est enregistré, et le fichier envoyé est effacé.
- **Le nombre de dossiers :** un collègue très technique ne peut plus obtenir de Supabase qu'un ordre de grandeur de tous les documents réunis (environ 1 annoncé pour 150), jamais par personne.
- **Dans mon espace,** « Afficher plus » ne change pas l'adresse, qui trahirait le nombre de dossiers. Si je quitte la page, la liste revient aux 20 premiers.
- L'espace verrouillé montre toujours trois blocs gris : ils ne disent rien du nombre de dossiers.
- **Textes ajoutés par l'IA, validés :** « Pour ranger un dossier client, il faut d'abord un espace personnel. », « Ce dossier ne sera visible que par vous. », « Votre espace personnel n'a pas pu être chargé : vous pouvez seulement partager. », « Votre espace personnel est verrouillé. Votre saisie est masquée : vous la retrouverez en l'ouvrant. », « Votre espace personnel s'est verrouillé avant l'enregistrement : rien n'a été enregistré. Réessayez. », « Votre espace personnel est verrouillé. Ouvrez-le, puis réessayez. », « Créez votre espace personnel pour y ranger un dossier client. », « Collez ici le texte du dossier. », « {n} dossiers », « Il disparaîtra de votre espace personnel, avec son fichier. », et « Dossier client » dans l'onglet du navigateur.

## À la fin du sprint

- [x] Les stories prévues, 2.6 à 2.9, sont terminées.

| Story | Date de fin réelle |
|---|---|
| 2.6 | 28 décembre |
| 2.7 | 28 décembre |
| Retours d'essais | 28 décembre |
| 2.8 | 29 décembre |
| 2.9 | 29 décembre |
