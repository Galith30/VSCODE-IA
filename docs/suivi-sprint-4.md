# NexaMind AI — Suivi du sprint 4

> **Objectif :** chacun gère ses documents, partagés ou personnels.
> **Fin conseillée :** 5 janvier 2027. C'est un repère : la qualité passe avant.
> **Résultat à montrer :** un dossier client personnel reste invisible pour un second compte.
> **Mis à jour le :** 28 décembre 2026. Le premier lot (2.6 et 2.7) est terminé : son SQL est lancé, mes 8 essais avec mon vrai projet Supabase sont réussis, et le lot est validé. Le petit lot de retours d'essais est terminé aussi : SQL lancé, 6 essais réussis, lot validé. La suite : 2.8 et 2.9, les documents personnels.

Les critères de chaque story sont dans [epics.md](epics.md#sprint-4). Les états et les règles de la formation sont les mêmes que dans le [suivi du sprint 1](suivi-sprint-1.md#les-états).

## Les stories

| Story | État | Fiche détaillée |
|---|---|---|
| **2.6** Modifier ses documents partagés | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-modifie-ses-documents-partages.md) |
| **2.7** Supprimer ses documents partagés | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-un-collaborateur-supprime-ses-documents-partages.md) |
| **Retours d'essais** Télécharger, retrouver et remplacer plus facilement | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-bibliotheque/tickets/story-retours-d-essais-avant-les-documents-personnels.md) |
| **2.8** Ranger un dossier client dans son espace | À faire | |
| **2.9** Gérer ses dossiers personnels | À faire | |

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

## À la fin du sprint

| Story | Date de fin réelle |
|---|---|
| 2.6 | 28 décembre |
| 2.7 | 28 décembre |
| Retours d'essais | 28 décembre |
| 2.8 | |
| 2.9 | |
