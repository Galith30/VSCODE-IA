# NexaMind AI — Plan des sprints

Ce plan présente, sans mots techniques, ce qui sera construit et à quelle date. Il résume [epics.md](epics.md), qui reste la référence : un changement se fait d'abord là-bas, puis ici.

- **Sprint :** une courte période de travail avec un seul objectif et un résultat à montrer.
- **Story :** un petit besoin d'un utilisateur, construit et testé en une seule fois.
- **Type « Standard » :** écrans, comptes et documents. **Type « IA » :** le sprint utilise l'intelligence artificielle, dont il faut aussi surveiller la qualité et le coût.
- **En option :** à faire seulement en cas d'avance.

**Les dates sont des repères :** la qualité passe avant, et mon formateur m'accorde plus de temps si besoin.

## Les 10 sprints

| Sprint | Fin conseillée | Objectif | Stories | Ce que je pourrai montrer | Type |
|---|---|---|---|---|---|
| **1** | Dim. 27 décembre 2026 | Chacun entre dans l'application avec le bon rôle. | 1.1 Créer son compte<br>1.2 Se connecter et protéger les pages<br>1.3 Utiliser le menu et se déconnecter<br>1.4 Consulter la liste des utilisateurs | Un collaborateur s'inscrit, se déconnecte et se reconnecte. L'administrateur voit la liste des comptes. | Standard |
| **2** | Mer. 30 décembre 2026 | Chacun possède un espace que personne d'autre ne peut ouvrir. | 1.5 Créer son espace personnel<br>1.6 Ouvrir et verrouiller son espace<br>1.7 Verrouiller l'espace après 15 minutes<br>1.8 Changer un mot de passe oublié<br>*En option, reportée le 26 décembre : 1.9 Retrouver un espace au code oublié* | L'espace s'ouvre avec le code, se bloque après 5 erreurs et se referme seul. Un mot de passe oublié se change par e-mail. | Standard |
| **3** | Dim. 3 janvier 2027 | L'équipe ajoute et lit des documents partagés. | 2.1a Ajouter un texte partagé et lire sa page<br>2.1b Voir la liste des documents<br>2.2 Classer et filtrer les documents<br>2.3 Lire un document sans quitter la liste<br>2.4 Importer un fichier texte (TXT ou Markdown)<br>2.5 Importer un PDF | Un texte collé, deux fichiers texte (TXT et Markdown) et un PDF sont dans la bibliothèque, classés et lisibles. | Standard |
| **4** | Mar. 5 janvier 2027 | Chacun gère ses documents, partagés ou personnels. | 2.6 Modifier ses documents partagés<br>2.7 Supprimer ses documents partagés<br>2.8 Ranger un dossier client dans son espace<br>2.9 Gérer ses dossiers clients sans perdre son travail | Un dossier client personnel reste invisible pour un second compte. | Standard |
| **5** | Ven. 8 janvier 2027 | La bibliothèque est remplie et bien tenue. | 2.10 Chercher par mots exacts<br>2.11 Gérer tous les documents partagés<br>2.12 Gérer les catégories<br>2.13 Remplir la bibliothèque de démonstration | Sur mon ordinateur, on cherche parmi 15 à 20 documents de démonstration. | Standard |
| **6** | Dim. 10 janvier 2027 | L'application est complète sans IA. | 3.1 Voir l'essentiel sur l'accueil<br>3.3 Suivre ses premiers pas<br>3.4 Chercher de partout avec Ctrl + K<br>*En option : 3.2 Repérer les nouveautés*<br>*En option : 3.5 Être prévenu quand la connexion est coupée* | Un parcours complet sur mon ordinateur, sans aucune IA : s'inscrire, gérer ses documents, protéger son espace. | Standard |
| **7** | Mer. 13 janvier 2027 | La recherche comprend le sens des mots, à un coût limité. | 4.1 Préparer les documents pour l'IA<br>4.2 Limiter le coût de l'IA<br>4.3 Préparer les documents déjà présents<br>4.4 Chercher par le sens | « Facturer un freelance » trouve la procédure de facturation des indépendants. | IA |
| **8** | Lun. 18 janvier 2027 | L'assistant répond, prouve et reconnaît ses limites. | 4.5a Obtenir une réponse avec ses sources<br>4.5b Voir la réponse s'écrire<br>4.6 Vérifier une source en un clic<br>4.7 Garder la main quand l'IA s'arrête | Une réponse s'écrit à l'écran, puis un clic sur sa source montre le passage utilisé. | IA |
| **9** | Mer. 20 janvier 2027 | L'assistant se souvient et respecte les données personnelles. | 4.8 Retrouver et poursuivre ses conversations<br>4.9 Interroger ses dossiers personnels<br>4.10 Proposer un résumé en 3 points | Léa obtient une réponse marquée « 🔒 Personnel ». Karim, avec la même question, n'obtient rien. | IA |
| **10** | Ven. 22 janvier 2027 | L'IA est accessible dès l'accueil, l'application est en ligne et sa qualité est prouvée. | 4.11 Poser une question depuis l'accueil<br>2.14 Ouvrir l'application en ligne<br>4.13 Prouver la qualité avant le jury<br>*En option : 4.12 Interroger l'assistant de partout* | À l'adresse nexamind.kerynovia.com, les 25 questions de contrôle sont jouées, avec leurs résultats notés. | IA |

**Selon ma formation,** l'IA se construit à la séquence 9 et la mise en ligne se fait à la séquence 12. C'est pourquoi la 2.14 est placée au sprint 10, après l'IA, avec son numéro d'origine. Ces deux séquences n'ont pas de date imposée : je les suis à mon rythme.

## Le total

| | Standard | IA | Total |
|---|---|---|---|
| Sprints | 6 | 4 | **10** |
| Stories prévues | 24 | 14 | **38** |
| Stories en option | 3 | 1 | **4** |

**Après les sprints :** les 23 et 24 janvier servent à corriger, et à tester une fois toute l'application avec le lecteur d'écran NVDA. L'application est terminée et testée vers le **25 janvier 2027**. La semaine suivante est réservée aux tests en ligne, à la démonstration et aux répétitions, pour une soutenance vers le **1er février 2027**.

## Comment je vérifie

J'ai allégé les vérifications le 26 décembre 2026, pour garder du temps pour les documents et l'IA. Un **lot** est un groupe de stories validées et enregistrées ensemble.

- **Mes essais à l'écran :** une seule liste à la fin de chaque lot, 8 essais au maximum, les plus importants. L'IA vérifie le reste avec ses tests automatiques.
- **La sécurité :** rien ne change. Je lance moi-même les scripts qui vérifient que personne ne voit les données d'un autre.
- **La relecture par des relecteurs indépendants :** une seule fois par lot, et seulement s'il touche à la sécurité ou aux documents personnels.
- **Le lecteur d'écran NVDA :** une seule fois, à la fin de l'application.
- **Les idées en plus :** l'IA me les propose en une ligne, sans les construire.

## Les points de contrôle

À chaque date, on répond par oui ou par non. Si la réponse est non, je peux aussi prendre plus de temps et décaler les dates.

| Date | Question | Si la réponse est non |
|---|---|---|
| **27 décembre** | Les 4 stories du sprint 1 sont-elles acceptées ? | Si le rythme ne suit pas, reporter le résumé en 3 points (4.10). |
| **3 janvier** | Les 13 stories des sprints 1 à 3 sont-elles acceptées ? | Reporter le résumé (4.10). Repousser après l'IA, mais avant la soutenance, la gestion des documents par l'administrateur (2.11) et celle des catégories (2.12). Le filtre « Erreur » de la 4.3 attend alors la 2.11. |
| **8 janvier** | Le sprint 5 est-il terminé ? | Les 9 et 10 janvier, finir la bibliothèque et faire seulement l'accueil (3.1). Commencer l'IA le 11. |
| **10 janvier** | Les premiers pas (3.3) et la recherche avec Ctrl + K (3.4) sont-ils acceptés ? | Les reporter et commencer l'IA le 11. |
| **18 janvier** | L'assistant répond-il avec ses sources ? | Reporter le résumé (4.10) s'il est encore prévu. Garder l'historique (4.8), les dossiers personnels (4.9), la question depuis l'accueil (4.11) et le contrôle de qualité (4.13). |
| **25 janvier** | Les 25 questions de contrôle sont-elles réussies, sans aucune fuite de données ? | Corriger seulement cela, avant toute autre chose. |

**Reporter n'est pas retirer :** la fonction reste demandée. Si elle n'est pas construite pour la soutenance, elle est signalée « non livrée ».

## Les points encore ouverts

**Une question à trancher**, seulement si la story 1.9, reportée, est construite un jour : que faire si une personne choisit un nouveau code identique à celui de son ancien espace archivé ? Le refuser révélerait l'ancien code.

**Deux points à surveiller :**

- **Le rythme réel :** il faut terminer 1 à 2 stories par jour, tests compris. Je ne note plus le temps passé par story : je suis le rythme avec les points de contrôle.
- **La date de la soutenance :** si elle change, toutes les dates se décalent avec elle.

**Quatre stories sont coupées en deux** au début de leur lot, car elles sont trop grosses : 2.1 (faite le 26 décembre : 2.1a et 2.1b), 2.13, 2.14 et 4.1. Le total de 38 stories compte chacune une seule fois : le travail prévu ne change pas.

**À préparer de mon côté :**

| Pour le | Quoi |
|---|---|
| 29 décembre | La clé Resend, pour envoyer les e-mails (1.8) |
| 3 janvier | Commencer à relire les documents de démonstration et les jeux de test (2.13) |
| 7 janvier | Les mots de passe et codes des comptes de démonstration, gardés hors de GitHub (2.13) |
| 10 janvier | La clé Gemini, 5 $ de crédit et la lecture des limites du compte, pour l'IA |
| Séquence 12 | Le compte Vercel, la ligne DNS chez OVH et mon accord pour le second projet Supabase, pour la mise en ligne (2.14) |
