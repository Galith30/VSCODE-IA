# Journal de bord — NexaMind AI

Ce journal montre au jury comment j'ai piloté l'IA pour construire NexaMind AI : ce que j'ai demandé, ce que j'ai gardé, corrigé ou refusé, et comment j'ai vérifié.

- **Outils :** Claude (d'après les commits) et la méthode BMAD, qui donne à l'IA des rôles comme chef de produit, designer, architecte ou Product Owner. J'utilise aussi une seconde conversation avec Claude, pour relire les propositions avant de les valider.
- **Sources :** l'historique Git, les documents du projet, mes propres indications et, pour les étapes 9 à 11, la conversation avec l'IA. Le code entre parenthèses est celui du commit, c'est-à-dire de la version enregistrée dans Git.
- **« À compléter »** signale une information que ces sources ne donnent pas.

## Où en est le projet ?

Au 23 décembre 2026, la conception est faite. Les stories 1.1, 1.2 et 1.3 sont terminées et testées par moi avec le vrai projet Supabase. La prochaine est la 1.4.

## Étapes passées

### 1. Cadrer le besoin — date à compléter

- **J'ai demandé :** à une IA de cadrer le projet, en lui collant l'énoncé du challenge, comme conseillé dans la formation.
- **L'IA a proposé :** une [note de cadrage](note-de-cadrage.md.odt) qui sépare ce qui est écrit dans l'énoncé de ses hypothèses.
- **J'ai corrigé ou refusé :** à compléter.
- **J'ai vérifié :** à compléter.
- **Suite :** cette note a servi de contexte pour démarrer le PRD.

### 2. Préparer le projet — 18 décembre 2026

- **J'ai demandé :** à compléter.
- **L'IA a proposé :** à compléter. Résultat : un projet Next.js relié à Supabase, avec la méthode BMAD (6ddda96), utilisable ensuite dans Claude Code (6947ed9).
- **J'ai corrigé ou refusé :** à compléter.
- **J'ai vérifié :** à compléter.

### 3. Définir le produit (PRD) — 20 décembre 2026

- **J'ai demandé :** un PRD à partir du challenge et de ma note de cadrage. Demande exacte : à compléter.
- **L'IA a proposé :** 12 fonctionnalités, 5 lots et 6 critères de réussite chiffrés (1b26e34).
- **J'ai corrigé ou refusé :** ma note donnait les mêmes droits à tous. J'ai choisi deux rôles, car si tout le monde modifiait les documents des autres, plus personne ne s'y retrouverait.
- **J'ai vérifié :** une vérification BMAD a trouvé des contradictions et des oublis, puis le PRD a été corrigé et validé (21e5347).

### 4. Concevoir les écrans — 21 décembre 2026

- **J'ai demandé :** à compléter.
- **L'IA a proposé :** 10 écrans avec leurs états, 9 parcours et des maquettes. Un mot de passe oublié demandait un e-mail et un SMS (7342854).
- **J'ai corrigé ou refusé :** le SMS a été retiré le même jour, lors de la révision du planning ; le lendemain, j'ai confirmé ce choix pour garder un budget de 0 €. L'archivage de l'espace personnel est devenu facultatif, pour gagner du temps (ab8805e).
- **J'ai vérifié :** chaque fonctionnalité a un écran et un parcours, et les contrastes de couleurs ont été calculés.

### 5. Rendre le PRD lisible en PDF — 21 décembre 2026

- **J'ai demandé :** à compléter.
- **L'IA a proposé :** des règles d'impression et un PDF au format A4 (6cea933).
- **J'ai corrigé ou refusé :** le cadenas en couleur empêchait l'affichage correct du PDF dans certaines visionneuses, dont celle de VS Code. Il est maintenant imprimé en noir (346b2ea).
- **J'ai vérifié :** à compléter.

### 6. Comparer deux versions des écrans — 21 décembre 2026

- **J'ai demandé :** une version B, à partir de mes textes, pour la comparer à la première (8778de1).
- **L'IA a proposé :** la version B, puis une fusion des deux avec 7 petits détails distinctifs, les « touches signature » (603b589).
- **J'ai corrigé ou refusé :** j'ai gardé l'apparence de B et le contenu de A. Le menu à gauche et l'historique à droite suivent les maquettes du formateur. L'ambre est réservé aux données personnelles.
- **J'ai vérifié :** j'ai imposé 4 contraintes (couleurs de confidentialité, tous les états, boutons interdits absents, ordinateur et téléphone). Elles ont été contrôlées dans les maquettes (698e8c3).

### 7. Choisir l'architecture — 22 décembre 2026

- **J'ai demandé :** que chaque fonctionnalité et chaque écran aient leur brique, avec les coûts et ce qui serait difficile à changer.
- **L'IA a proposé :** une seule application Next.js, avec Supabase, Gemini, Resend et Vercel, pour environ 5 $ au départ (5837e40).
- **J'ai corrigé ou refusé :** après relecture, j'ai ajouté un plafond d'IA pour toute l'application, un message quand le résumé est partiel, et l'effacement des brouillons à la déconnexion. J'ai ensuite validé un plafond d'IA de 1 $ par jour et des questions de 2 000 caractères au maximum (36e29bd).
- **J'ai vérifié :** une vérification BMAD a conduit à ajouter 4 règles, dont la suppression complète des fichiers et la limite du coût de l'IA (fcb4234).

### 8. Découper le premier lot — 22 décembre 2026

- **J'ai demandé :** de petites tâches pour le lot « Comptes et espaces ».
- **L'IA a proposé :** 8 tâches et une neuvième facultative (bc43be4), puis la fiche détaillée de la première (8c42d28).
- **J'ai corrigé ou refusé :** j'ai fait aligner l'architecture, puis arrêté la construction de la tâche 1 pour terminer le découpage complet. J'avais validé le découpage et trois détails de la première fiche.
- **J'ai vérifié :** les 49 exigences ont chacune leur tâche, et la base Supabase était toujours vide. J'ai aussi fait vérifier chez Resend le domaine qui enverra les e-mails (31bb8bc).

### 9. Découper tout le projet en sprints — 22 décembre 2026

- **J'ai demandé :** des epics, des stories et des sprints pour tout le projet, avec l'IA en dernier et une application qui fonctionne d'abord sans elle.
- **L'IA a proposé :** 4 epics et 10 sprints. Elle m'a prévenue que placer l'IA en dernier est risqué, car c'est le cœur du challenge.
- **J'ai corrigé ou refusé :**
  - le calendrier : d'abord sans date, puis terminé le 25 janvier, pour garder une semaine de tests et de répétitions ;
  - deux stories sont devenues facultatives, et la première story de l'assistant a été coupée en deux ;
  - le test avec lecteur d'écran se fait une fois par sprint, et non à chaque story ;
  - **j'ai refusé** que l'application rejette un code identique à celui d'un ancien espace, car ce refus révélerait l'ancien code.
- **J'ai vérifié :** j'ai fait contrôler que chaque fonctionnalité, règle et objectif du PRD a une story, et que l'ordre des lots est cohérent.

### 10. Comparer le plan à l'énoncé — 22 décembre 2026

- **J'ai demandé :** d'enregistrer l'énoncé, de contrôler la couverture et de créer ce journal.
- **L'IA a proposé :** un tableau de couverture dans [epics.md](epics.md#vérification-de-la-couverture) et ce journal.
- **J'ai corrigé ou refusé :** les outils sont présentés comme mes choix.
- **J'ai vérifié :** une seconde relecture a comparé l'énoncé aux stories, sans trouver de manque.

### 11. Contrôler que le projet est prêt — 22 décembre 2026

- **J'ai demandé :** un contrôle de préparation à Sofia, la Product Owner BMAD, sans rien coder et sans supprimer d'exigence.
- **L'IA a proposé :** la décision « CONCERNS », avec 4 points bloquants, 14 améliorations et 3 questions ([rapport](controle-preparation.md)).
- **J'ai corrigé ou refusé :** j'ai accepté les corrections, avec mes précisions :
  - les fiches sont écrites juste avant chaque story : c'est une réserve que j'accepte ;
  - un dossier verrouillé ne révèle jamais son titre, ni un nombre ;
  - mon dépôt GitHub est public, donc aucun mot de passe, code ou clé ne doit y figurer, même pour un compte d'essai ;
  - une fonction peut être reportée, jamais retirée.
- **J'ai vérifié :** un second contrôle a été fait après les corrections. Il ne reste aucun blocage connu pour le sprint 1, et le [suivi du sprint 1](suivi-sprint-1.md) est prêt.

## Étapes à venir

Les dates sont celles du [calendrier conseillé](epics.md#calendrier). Le résultat réel de chaque sprint reste **à compléter**.

| Sprint | Fin prévue | Ce qui est prévu | Comment je vérifierai |
|---|---|---|---|
| 1 | 27 décembre | Comptes, connexion, menu, liste des utilisateurs | Inscription, connexion et refus d'accès dans le navigateur |
| 2 | 30 décembre | Espace personnel et mot de passe oublié | Deux navigateurs, 5 codes faux, e-mail reçu |
| 3 | 3 janvier | Ajout et lecture de documents | Texte collé, TXT, Markdown et PDF, puis fichiers refusés |
| 4 | 5 janvier | Modification, suppression, dossiers personnels | Un second compte ne voit pas mes dossiers |
| 5 | 8 janvier | Recherche par mots exacts, administration, données de démonstration | Comptes de démonstration sur mon ordinateur |
| 6 | 10 janvier | Tableau de bord | Parcours complet, sans aucune IA |
| 7 | 13 janvier | Préparation des documents et recherche par le sens | 10 recherches de test, 0 fuite |
| 8 | 18 janvier | Assistant avec sources | Questions connues et questions hors sujet |
| 9 | 20 janvier | Historique, dossiers personnels, résumés | Même question avec deux comptes |
| 10 | 22 janvier | Assistant depuis l'accueil, mise en ligne (séquence 12), contrôle de qualité | 25 questions de contrôle à l'adresse en ligne |
| Tests et répétitions | 26 au 31 janvier | Tests en ligne, démonstration, répétitions | Essai par une personne qui découvre l'application |

## Stories réalisées

À la fin de chaque story, on ajoute une ligne à ce tableau. Une phrase courte par case suffit.

| Date | Story | J'ai demandé | L'IA a proposé | J'ai corrigé ou refusé, et pourquoi | J'ai vérifié |
|---|---|---|---|---|---|
| 23 décembre | 1.1 — Créer son compte | Un premier lot de stories, ni trop petit ni trop grand, sans lancer le SQL à ma place | Les stories 1.1 à 1.3 ensemble. Pour la 1.1 : l'écran d'inscription, et une table des profils sans e-mail ni date, car tout le monde peut la lire | Deux champs « Nom » et « Prénom » au lieu d'un seul, car beaucoup de gens écrivent leur nom en premier, un nom ou un prénom composé s'écrit parfois avec un espace, et un nom long tient mal dans une seule case. Un mot de passe plus fort : majuscule, minuscule, chiffre et signe, sans accent ni trait d'union. Une fenêtre sur les cookies, d'après un modèle que j'ai fourni | Avec le vrai Supabase : compte créé, puis même adresse refusée ; ensuite, un second compte avec les deux nouveaux champs. Script de sécurité : 18 contrôles « OK » sur 18 |
| 23 décembre | 1.2 — Se connecter et protéger les pages | Voir 1.1 | Deux contrôles : un portier à l'entrée, puis une question à Supabase dans chaque page | J'ai demandé une revue par deux relecteurs indépendants. Elle a trouvé un cas où une panne déconnectait l'utilisateur ; il est corrigé | Avec le vrai Supabase : mauvais identifiants refusés, puis connexion réussie |
| 23 décembre | 1.3 — Utiliser le menu et se déconnecter | Voir 1.1 | Ne pas utiliser la déconnexion standard de Supabase : sans réseau, elle annonce une déconnexion qui n'a pas eu lieu | La revue a trouvé une déconnexion qui échouait si la session était déjà fermée, et un menu qui restait ouvert sur téléphone ; les deux sont corrigés | Avec le vrai Supabase : déconnexion réussie, deux fois. Sur iPhone : tout est aligné et fonctionne. J'ai signalé une déconnexion inattendue : mes deux pages étaient sans doute dans le même navigateur. Refait avec deux navigateurs différents : l'autre reste connecté |
| 24 décembre | 1.4 — Consulter la liste des utilisateurs | Un second lot cohérent, sans la clé `service_role` | Une fonction de la base qui vérifie elle-même le rôle, puis donne la liste. La clé secrète, prévue par l'architecture, n'est plus utile | La clé `service_role`, prévue au départ : je l'ai refusée | Avec le vrai Supabase : la liste s'affiche en administrateur ; en collaborateur, pas de lien et page introuvable. Script de sécurité : 16 contrôles « OK » sur 16 |
| 24 décembre | 1.5 — Créer son espace personnel | Voir 1.4 | Le serveur mélange le code à un secret, et la base n'en garde qu'une empreinte : même une base volée ne donne pas les codes | Rien à corriger. J'ai validé la fiche et les textes | Avec le vrai Supabase : codes différents refusés, puis espace créé. Script de sécurité des stories 1.5 à 1.7 : 43 contrôles « OK » sur 43 |
| 24 décembre | 1.6 — Ouvrir et verrouiller son espace | Voir 1.4 | Lier l'ouverture à la session : se déconnecter referme l'espace automatiquement. Les essais sont comptés par la base, pour tous les appareils | J'ai remarqué qu'après 5 codes faux dans un navigateur, l'espace restait ouvert dans l'autre. Le critère ne le précisait pas. J'ai choisi de le laisser ouvert, et la règle est maintenant écrite | Avec le vrai Supabase et deux navigateurs : ouverture séparée, verrouillage, 5 codes faux puis blocage. Pendant le blocage, un espace verrouillé ne se rouvre pas |
| 24 décembre | 1.7 — Verrouiller après 15 minutes | Voir 1.4 | La base décide avec son horloge ; l'écran avertit et masque à temps, mais ne peut jamais ouvrir | Rien à corriger. J'ai validé la fiche et les textes | Avec le vrai Supabase : avertissement, puis fermeture sans activité. Après une déconnexion, l'espace est refermé |
| 24 décembre | 1.4 à 1.7 — Relecture par quatre relecteurs indépendants | La relecture BMAD du lot, puis les 18 corrections et mes deux décisions | Il a fallu trier : 20 remarques gardées, 18 rejetées. La plus grave : si la réponse à la création se perdait, on pouvait retenir un code qui n'était pas le bon, sans pouvoir le changer | J'ai fixé les limites de la correction : elle ne remplace qu'une fonction, garde les mêmes droits, n'ouvre pas l'espace et ne dit jamais si le nouveau code est identique, sinon on pourrait deviner le code sans être bloqué. J'ai aussi interdit d'écrire un code, une preuve, un secret ou un mot de passe dans les traces d'erreur | Avec le vrai Supabase : migration réussie, 50 contrôles « OK » sur 50, puis essais à l'écran. Un espace déjà créé est signalé et reste verrouillé, et se déconnecter dans un onglet déconnecte aussi l'autre. J'ai aussi demandé pourquoi un avertissement s'affiche à 14 minutes : la règle des 15 minutes n'a pas changé |
| 24 décembre | 1.8 — Changer un mot de passe oublié | Commencer la story 1.8. J'avais remarqué que le lien manquait sur l'écran de connexion | Le lien n'est consommé qu'au clic sur « Enregistrer », car certaines messageries ouvrent les liens à l'avance. L'écran répond la même chose que le compte existe ou non | Mes essais ont montré quatre défauts. Le même mot de passe qu'avant était accepté : je l'ai fait refuser. Une adresse correcte a été refusée : j'ai demandé de chercher la cause avant de corriger. Une erreur restait affichée après ma correction. « Verrouiller maintenant » ne verrouillait pas quand le serveur ne répondait pas | Avec le vrai Supabase : e-mail en français reçu, mot de passe changé, autre navigateur déconnecté, espace ouvert avec le même code, lien déjà utilisé et 4e demande refusés, même message pour une adresse sans compte. Le 26 décembre, les corrections : même mot de passe refusé puis un autre accepté sans nouveau lien, erreur effacée dès la frappe, connexion avec le remplissage d'Edge, verrouillage immédiat, avec ou sans serveur. J'ai aussi décidé que fermer le navigateur déconnectera ; c'est à construire |
| 26 décembre | 1.8 et verrouillage — Relecture et corrections | La relecture BMAD de la 1.8, puis la correction de 9 points sur 14, avec d'abord un test qui montre chaque défaut. Un script SQL où un collaborateur B s'attaque à l'espace de A | L'IA croyait le verrouillage réparé. Un relecteur indépendant a montré qu'une page rechargée réaffichait l'espace, et qu'un serveur muet bloquait tous les onglets. Corrigé, puis relu une seconde fois | J'ai demandé cette relecture parce que la première correction était incomplète. J'ai reporté 5 points, dont 2 à revoir avant une vraie mise en ligne | Avec le vrai Supabase : 4 essais à l'écran réussis. Scripts de sécurité : 62 contrôles « OK » sur 62, et 21 sur 21 |
| 26 décembre | Durée de connexion | Que fermer le navigateur déconnecte | Retirer la durée de 400 jours du cookie de connexion. Puis, comme cela ne suffisait pas : une déconnexion après 30 minutes sans activité, vérifiée par le serveur, avec un avertissement une minute avant | J'ai vu que je restais connectée après avoir fermé Edge, et qu'une autre personne sur le même ordinateur arriverait sur mon compte. La cause : mon Edge rouvre les onglets précédents. J'ai accepté la seconde protection | Avec le vrai Supabase : mes essais sont réussis. L'avertissement « Rester connecté » est vérifié par l'IA seulement |
| 27 décembre | 2.1a à 2.3 — Ajouter, lister, filtrer et lire des textes partagés | Un lot cohérent du sprint 3, avec des fiches courtes, sans attendre leur validation. Pas de SQL lancé à ma place | Les textes collés d'abord, les fichiers dans un second lot. La base refuse elle-même « Dossiers clients » pour un document partagé | J'ai trouvé un défaut bloquant : la catégorie choisie revenait sur « Choisir… ». Les 63 essais de l'IA ne l'avaient pas vu, car son script ne choisissait pas comme une vraie personne. J'ai donné une piste, et demandé de vérifier la cause avant de corriger, puis un test qui échoue avant la correction | Avec le vrai Supabase : migration réussie, script de sécurité 50 « OK » sur 50, puis mes 8 essais à l'écran réussis : ajout, second compte, filtres, volet et coupure du Wi-Fi. La catégorie, choisie à la souris, reste choisie après la correction. « Afficher plus » et « Ouvrir la page du document » sont vérifiés par l'IA seulement |
| 27 décembre | 2.4 et 2.5 — Importer un fichier TXT, Markdown ou PDF | Le second lot du sprint 3, sans attendre la validation des fiches. Un espace de stockage privé, préparé dans une migration que je fais relire et que je lance moi-même. L'envoi direct des gros fichiers attend Vercel | Lire le PDF dans le navigateur avec pdf.js, pour refuser un scan avant l'envoi. Un fichier se lit seulement si on a le droit de lire son document | La relecture indépendante a trouvé 7 points : 5 corrigés. Les essais à l'écran de l'IA en ont montré un autre : une apostrophe dans le titre faisait perdre le nom du PDF téléchargé. Après mes essais, j'ai demandé que le nom d'un fichier refusé reste affiché avec « Refusé » : sinon, quand on importe plusieurs fichiers, on ne sait plus lequel a échoué | Avec le vrai Supabase : migration réussie, script de sécurité 43 « OK » sur 43, puis mes 8 essais à l'écran réussis. Après la correction, un fichier Word et un PDF scanné gardent leur nom avec « Refusé », et « Retirer » les efface. Le refus d'un texte trop long est vérifié par l'IA seulement |
| 27 décembre | 2.6 et 2.7 — Modifier et supprimer ses documents partagés | Le premier lot du sprint 4, sans attendre la validation des fiches. Seul l'auteur peut agir, même sans passer par l'écran. Pas de clé `service_role`, et je lance moi-même le SQL relu | La base vérifie l'auteur, et n'accepte d'effacer un fichier que s'il ne sert plus. Une fenêtre « Quitter sans enregistrer ? », aussi pour la flèche Retour du navigateur | Les essais de l'IA ont montré deux défauts : deux formulaires en mémoire portaient les mêmes identifiants, et « Document supprimé. » passait derrière la fenêtre. La relecture indépendante a trouvé 5 points : 4 corrigés, 1 reporté | Avec le vrai Supabase : migration réussie, script de sécurité 58 « OK » sur 58, puis mes 8 essais à l'écran réussis le 28 décembre : modifier, remplacer un fichier, quitter, second compte et supprimer. J'ai vu dans Storage que les anciens fichiers sont bien effacés |
| 28 décembre | Retours d'essais, avant la 2.8 | Six retours après mes propres essais, avec des captures d'écran : télécharger pour tous les lecteurs, voir le format et le nom du fichier, un titre qui suit le nouveau fichier, et des éléments cliquables qui en ont l'air. Les droits ne changent pas, et rien d'autre n'est ajouté | Garder le nom d'origine dans la base, qui le contrôle elle-même. Pour les anciens fichiers, prendre le titre. Un bouton « Reprendre l'ancien titre » | La relecture indépendante n'a pas trouvé de faille, mais 5 petits défauts, tous corrigés : le message sur le titre pouvait rester affiché à tort, et une ligne du script SQL promettait plus qu'elle ne vérifiait | Avec le vrai Supabase : migration réussie, script de sécurité 27 « OK » sur 27, puis mes 6 essais à l'écran réussis : télécharger avec deux comptes, remplacer un fichier, reprendre l'ancien titre, filtrer par catégorie, ouvrir mon espace depuis le haut de l'écran |
| 28 décembre | 2.8 et 2.9 — Ranger et gérer ses dossiers clients personnels | Le second lot du sprint 4, le plus sensible. Un dossier est lisible par son auteur seulement, espace ouvert, et la base doit le garantir même sans l'écran. Jamais de passage de personnel à partagé, ni l'inverse. Relecture indépendante demandée | La base vérifie l'auteur et l'espace ouvert à chaque lecture. L'écran retire le contenu au verrouillage, mais garde la saisie dans l'onglet | La relecture indépendante a trouvé 6 points : 5 corrigés, 1 limite écrite. Le plus surprenant : sans voir aucun dossier, on pouvait en estimer le nombre avec les statistiques de la base | Avec le vrai Supabase : migration relue puis lancée, script de sécurité 95 « OK » sur 95, et mes 8 essais à l'écran réussis. L'essai 5 avait d'abord montré un défaut (ligne suivante). Lot validé le 29 décembre |
| 28 décembre | 2.8 — « Partagé » coché par erreur en venant de l'espace | Reproduire d'abord, sans inventer. La bonne case à chaque arrivée. En cas de doute, ne rien cocher. Un test qui échoue avant la correction | Next.js garde le formulaire quitté, avec son ancien choix. Chaque lien dit maintenant d'où l'on vient | J'ai trouvé ce défaut, que les essais de l'IA n'avaient pas vu, et précisé qu'il suivait un choix « Partagé » d'une visite précédente. La première explication de l'IA ne suffisait pas : le défaut n'est apparu à l'écran qu'avec les flèches Retour et Suivant. Le cas du lien n'a pas été reproduit, mais il est protégé. J'ai confirmé la règle : à l'ajout, je choisis librement ; une fois enregistré, un dossier personnel ne peut plus jamais être partagé | Avec le vrai Supabase, le 29 décembre : l'essai 5 refait et les 3 essais de la correction, tous réussis. Le sprint 4 est terminé |
| 29 décembre | 2.10 à 2.12 — Chercher, gérer les documents partagés et les catégories | Le premier lot du sprint 5, sans attendre la validation des fiches. La recherche et l'administration ne révèlent jamais un dossier personnel : ni titre, ni extrait, ni nombre. Une recherche qui marche en français, sans IA, et qu'on me dise ce qu'elle ne trouve pas. Relecture indépendante demandée | La recherche en français de PostgreSQL, complétée pour les accents et des pluriels qu'elle manque. L'administrateur a des droits sur les documents partagés seulement. Les mots cherchés dans l'espace personnel ne vont pas dans l'adresse de la page | Rien à corriger après mes essais. J'ai validé les fiches et les textes. La relecture indépendante n'a trouvé aucune fuite, mais 5 défauts, corrigés avant mes essais : par exemple, « élus » ne trouvait pas « élu » | Avec le vrai Supabase : 121 contrôles « OK » sur 121, puis 8 essais réussis sur 8, avec l'administrateur et un collaborateur |
| 29 décembre | 2.13 — Remplir la bibliothèque de démonstration | Des documents inventés mais précis, 25 questions avec leur réponse, et tout voir avant le chargement. Deux scripts SQL séparés, que je lance moi-même. Aucun mot de passe ni code dans Git | 18 documents partagés, 2 dossiers personnels, et des mots pièges qui n'existent que dans un dossier personnel. Des identifiants fixes, pour relancer sans doublon | J'ai gardé mon compte administrateur ici. J'ai précisé que le nettoyage ne supprime rien sans ma confirmation, et ne touche ni aux catégories, ni aux réglages. J'ai ajouté un document piégé pour tester l'assistant, et la date de modification dans les listes | Avec le vrai Supabase : migration 25 « OK » sur 25, nettoyage puis chargement réussis, démonstration 20 « OK » sur 20, et mes 8 essais à l'écran réussis. Lot validé le 30 décembre |
| 30 décembre | 4.1 et 4.2 — Préparer les documents pour l'IA et limiter le coût | Le premier lot du sprint 6, avec un plan à valider avant de construire. Un faux Gemini dans les tests, aucun vrai appel sans mon accord. Les limites lues dans mon compte Google à respecter | Couper la 4.1 en deux. Garder les passages d'un dossier personnel derrière son espace ouvert. Réserver le coût avant chaque envoi | J'ai choisi d'utiliser la clé secrète de Supabase, à trois conditions : un seul dossier, un test qui prouve qu'elle n'arrive jamais dans le navigateur, et le moins de droits possible dans la base. La relecture indépendante a trouvé 13 points : la raison d'une erreur, visible par tous, pouvait laisser deviner une activité personnelle. Corrigé | Avec le vrai Supabase et le vrai Gemini : 112 contrôles « OK » sur 112, puis 8 essais réussis sur 8. Lot validé le 30 décembre |
| 30 décembre | 4.3 et 4.4 — Préparer les documents déjà présents et chercher par le sens | Le dernier lot du sprint 6. Un moyen simple de préparer les 18 documents sans dépasser les limites de Google, un seuil facile à régler, et une recherche qui continue par mots exacts si l'IA ne répond pas | Un bouton qui prépare les documents un par un. Un script qui mesure le seuil, au lieu de le deviner : Google n'en conseille aucun | J'ai demandé qu'un document jamais préparé affiche « À préparer », sans rouge : ce n'est pas une erreur. Le script de mesure ne doit jamais afficher la clé et n'envoie que des textes inventés. La relecture indépendante n'a trouvé aucune fuite, mais 7 défauts, tous corrigés : par exemple, un document refusé pouvait bloquer le bouton | Avec le vrai Supabase et le vrai Gemini : 48 contrôles « OK » sur 48, seuil mesuré puis réglé à 0,62, et 8 essais réussis sur 8. Les 20 documents sont « Prêt », et le bon document est premier dans les 10 recherches de test. À revoir après l'assistant si cela gêne : un seul mot peut montrer une dizaine de documents. Lot validé le 30 décembre |
| 1er janvier | 4.5a et 4.5b — L'assistant répond avec ses sources, au fil de l'eau | Le premier lot du sprint 7. Répondre seulement avec les documents partagés, citer ceux qui ont servi, avouer quand rien ne répond, ne jamais obéir à un document. Un faux Gemini dans les tests, et une relecture indépendante, car les conversations sont privées | L'IA donne d'abord son verdict et ses sources, et le code les vérifie avant d'afficher le premier mot. Un script que je lance moi-même pose 18 questions au vrai Gemini, avec la consigne de l'application | J'ai décidé qu'une réponse coupée compte dans les 30 dès qu'un texte s'est affiché. En lisant les vraies réponses, j'ai fait corriger la consigne par des règles générales : toutes les étapes, la condition dès la première phrase, les décisions avec leur date, le vouvoiement et les accents. Les règles de sécurité n'ont pas changé. Google était parfois surchargé : le script attend et réessaie. La relecture indépendante n'a trouvé aucune fuite, mais 10 points : 6 corrigés, les autres notés | Avec le vrai Supabase et le vrai Gemini : 71 contrôles « OK » sur 71, 10 réponses justes sur 10, 5 aveux sur 5, document piégé 3 sur 3, toutes les sources bonnes, et 8 essais réussis sur 8. Mes retours d'essais sont notés pour la suite, sans être construits. Lot validé le 1er janvier |
