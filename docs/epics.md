# NexaMind AI — Epics, User Stories et sprints

> **Qui lit ce document :** le porteur du projet, le jury et les assistants IA qui coderont l'application.
> **Ce qu'il fixe :** l'ordre de construction, les stories et les sprints.
> **Statut :** epics, stories et sprints validés par le porteur de projet le 2026-12-22.
> **Contrôle :** corrections du [contrôle de préparation](controle-preparation.md) appliquées le 2026-12-22. En cas de changement de calendrier, ce document est modifié d'abord, puis [plan-sprints.md](plan-sprints.md) dans la même demande.
> **Nouvel ordre :** depuis le 2026-12-28, l'IA (sprints 6 à 8) passe avant le tableau de bord (sprint 9). **Cet ordre remplace celui des autres documents** : PRD, EXPERIENCE.md, controle-preparation.md et tickets. Voir [Vos décisions du 2026-12-28](#vos-décisions-du-2026-12-28).
> **Règles de la formation :** ajoutées le 2026-12-23, voir [Règles de ma formation](#règles-de-ma-formation). Elles passent avant tout autre document.
> **Sources :** [énoncé du challenge](enonce-challenge.md), [PRD v1.13](../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md), [EXPERIENCE.md](EXPERIENCE.md), [DESIGN.md](DESIGN.md), [ARCHITECTURE.md](ARCHITECTURE.md), [note de cadrage](note-de-cadrage.md.odt) et [tickets du lot E01](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/epic-comptes-et-espaces.md).

## Sommaire

- [L'essentiel](#lessentiel)
- [Mots utiles](#mots-utiles)
- [Tableau des sprints](#tableau-des-sprints)
- [Calendrier](#calendrier)
- [Règles de ma formation](#règles-de-ma-formation)
- [Règles pour toutes les stories](#règles-pour-toutes-les-stories)
- [Epic 1 — Comptes et espaces (E01)](#epic-1--comptes-et-espaces-e01)
- [Epic 2 — Bibliothèque (E02)](#epic-2--bibliothèque-e02)
- [Epic 3 — Tableau de bord (E05)](#epic-3--tableau-de-bord-e05)
- [Epic 4 — IA (E03 + E04)](#epic-4--ia-e03--e04)
- [Vérification de la couverture](#vérification-de-la-couverture)
- [Si le temps manque](#si-le-temps-manque)
- [Décisions et hypothèses](#décisions-et-hypothèses)
- [Documents alignés](#documents-alignés)

## L'essentiel

Le projet compte **4 epics et 10 sprints**, avec **38 stories prévues** et **7 stories en option** (1.9, 3.2, 3.5, 3.6, 3.7, 3.8 et 4.12).

**Repère :** une application terminée et testée vers le **25 janvier 2027**, pour une soutenance vers le 1er février. **La qualité passe avant les dates**, et le formateur accorde plus de temps si besoin.

**Est-ce que cela tient ?** Oui pour les 38 stories prévues, mais c'est serré. Les 7 options se font seulement en cas d'avance. Le détail est dans [Calendrier](#calendrier).

```mermaid
flowchart LR
    A[Epic 1 : Comptes et espaces] --> B[Epic 2 : Bibliothèque]
    B --> D[Epic 4 : IA, sprints 6 à 8]
    D --> C[Epic 3 : Tableau de bord]
    C --> J{{Jalon : tout marche avec l'IA coupée}}
    J --> F[Epic 4, fin : IA sur l'accueil, mise en ligne, contrôle de qualité]
```

| Epic | Ce qu'on obtient à la fin | Stories | Sprints |
|---|---|---|---|
| **1 — Comptes et espaces** (E01) | Chacun a un compte, un rôle et un espace personnel protégé | 8, et 1 en option | 1 et 2 |
| **2 — Bibliothèque** (E02) | Les documents sont ajoutés, classés, cherchés et protégés | 13 | 3 à 5 |
| **3 — Tableau de bord** (E05) | L'accueil montre l'essentiel, et l'application reste utilisable avec l'IA coupée | 3, et 5 en option | 9 ; 3.6 à 3.8 après |
| **4 — IA** (E03 + E04) | L'assistant répond avec ses sources, sans fuite ; l'application est en ligne | 14, et 1 en option | 6 à 8, puis 10 |

## Mots utiles

| Terme | Explication simple |
|---|---|
| **Epic** | Un grand morceau du produit, qu'on peut montrer seul une fois terminé. |
| **User Story** (ou story) | Un petit besoin d'un utilisateur, construit et testé en une seule conversation avec l'assistant. |
| **Critère d'acceptation** | Un test dont la réponse est oui ou non. Si toutes les réponses sont « oui », la story est terminée. |
| **Sprint** | Une courte période de travail avec un seul objectif et un résultat à montrer. |
| **Jalon** | Une étape importante, où l'on vérifie que tout ce qui précède fonctionne. |
| **Sprint standard / IA** | Standard : écrans, comptes et documents. IA : le sprint utilise Gemini, donc il faut aussi surveiller la qualité des réponses et le coût. |
| **Mots exacts / par le sens** | Par mots exacts, la recherche trouve les mots tapés. Par le sens, elle trouve aussi un texte qui dit la même chose autrement. |
| **Préparation** | Le travail qui rend un document utilisable par l'IA : le couper en passages et traduire leur sens en nombres. |
| **Migration** | Un fichier qui décrit un changement de la base de données. |

**Les codes** E01 à E05 sont les lots du PRD. CAP désigne une fonctionnalité, INV une règle métier, OKR un objectif mesuré et S1 à S7 les touches signature de l'UX.

## Tableau des sprints

| Sprint | Type | Fin conseillée | Objectif | Stories | Résultat à montrer |
|---|---|---|---|---|---|
| **1** | Standard | **dim. 27 déc.** | Chacun entre dans l'application avec le bon rôle. | 1.1, 1.2, 1.3, 1.4 | Un collaborateur s'inscrit, se déconnecte et se reconnecte ; l'administrateur voit la liste des comptes. |
| **2** | Standard | **mer. 30 déc.** | Chacun possède un espace que personne d'autre ne peut ouvrir. | 1.5, 1.6, 1.7, 1.8 · *en option, reportée : 1.9* | L'espace s'ouvre avec le code, se bloque après 5 erreurs et se referme seul ; un mot de passe oublié se change par e-mail. |
| **3** | Standard | **dim. 3 janv.** | L'équipe ajoute et lit des documents partagés. | 2.1a, 2.1b, 2.2, 2.3, 2.4, 2.5 | Un texte collé, un fichier TXT, un Markdown et un PDF sont dans la bibliothèque, classés et lisibles. |
| **4** | Standard | **mar. 5 janv.** | Chacun gère ses documents, partagés ou personnels. | 2.6, 2.7, 2.8, 2.9 | Un dossier client personnel reste invisible pour un second compte. |
| **5** | Standard | **ven. 8 janv.** | La bibliothèque est remplie et bien tenue. | 2.10, 2.11, 2.12, 2.13 | Sur l'ordinateur de développement, on cherche parmi 15 à 20 documents de démonstration. |
| **6** | IA | **lun. 11 janv.** | La recherche comprend le sens des mots, à un coût limité. | 4.1, 4.2, 4.3, 4.4 | « Facturer un freelance » trouve la procédure de facturation des indépendants. |
| **7** | IA | **sam. 16 janv.** | L'assistant répond, prouve et reconnaît ses limites. | 4.5a, 4.5b, 4.6, 4.7 | Une réponse s'écrit à l'écran, puis un clic sur sa source montre le passage utilisé. |
| **8** | IA | **lun. 18 janv.** | L'assistant se souvient et respecte les données personnelles. | 4.8, 4.9, 4.10 | Léa obtient une réponse marquée « 🔒 Personnel » ; Karim, avec la même question, n'obtient rien. |
| **9** | Standard | **mer. 20 janv.** | L'accueil montre l'essentiel, et tout reste utilisable avec l'IA coupée. | 3.1, 3.3, 3.4 · *en option : 3.2, 3.5* | Le [jalon « IA coupée »](#jalon--tout-marche-avec-lia-coupée) est joué en entier. |
| **10** | IA | **ven. 22 janv.** | L'IA est accessible dès l'accueil, l'application est en ligne et sa qualité est prouvée. | 4.11, 2.14, 4.13 · *en option : 4.12* | À l'adresse `nexamind.kerynovia.com`, les 25 questions de contrôle sont jouées, avec leurs résultats notés. |

Un sprint commence quand les stories prévues du précédent sont acceptées. L'IA commence à la séquence 9 ; le 9 janvier est un repère. S'il reste alors des stories 2.11 ou 2.12, vous choisissez : les finir d'abord ou après. Une story en option ne se commence que si vous êtes en avance.

## Calendrier

**Toutes les dates de ce document sont des repères, pas des obligations** [Décision du 2026-12-23]. En cas de retard, on décale d'abord les dates. Reporter une story reste possible, si vous le décidez. On ne valide jamais une story incomplète pour tenir une date.

### Le découpage tient-il dans le délai ?

- **Les 38 stories prévues : oui, mais c'est serré.** Il faut en terminer 1 à 2 par jour, tests compris.
- **L'IA a assez de temps :** 11 stories du 9 au 18 janvier (6 jours de semaine et 2 week-ends). Les deux dernières (4.11 et 4.13) et la mise en ligne (2.14) suivent les 21 et 22 janvier, puis 3 jours de marge.
- **Le point le plus fragile est la fin :** 3 stories de tableau de bord les 19 et 20 janvier, puis 3 stories les 21 et 22. La 3.1 passe en premier, car la 4.11 en a besoin.
- **Il n'y a pas de marge avant l'IA.** En cas de retard, on décale les dates, ou on réduit le sprint 9 si vous le décidez. Un retard touche maintenant le tableau de bord avant de toucher l'IA.

Du 23 décembre au 22 janvier, il y a 22 jours de semaine (sans le 25 décembre) et 4 week-ends. Seul le 25 décembre est exclu : le 1er janvier compte donc comme un jour travaillé.

| Heures de cours par jour de semaine | Heures pour le projet | Temps moyen par story (38 stories) |
|---|---|---|
| 0 h | 244 à 252 h | environ 6 h 30 |
| 3 h | 178 à 186 h | environ 4 h 45 |
| 5 h | 134 à 142 h | environ 3 h 30 |

Ce temps comprend tout : construire, tester, corriger et valider. Le temps passé par story n'est plus noté [Décision du 2026-12-26] : le rythme se suit avec les [points de contrôle](#les-points-de-contrôle).

### Les périodes

| Période | Ce qu'on fait |
|---|---|
| 23 décembre au 8 janvier | Sprints 1 à 5 : comptes, puis bibliothèque |
| 9 au 18 janvier | Sprints 6 à 8 : l'IA (recherche par le sens, assistant, historique et dossiers personnels) |
| 19 et 20 janvier | Sprint 9 : tableau de bord, puis jalon « IA coupée » |
| 21 et 22 janvier | Sprint 10 : question depuis l'accueil, crédit Gemini, mise en ligne, puis contrôle de qualité |
| **23 et 24 janvier** | **Marge** : corriger et finir l'IA ; tester toute l'application avec NVDA, une seule fois |
| **25 janvier** | Dernière vérification. Le soir, l'application est figée : plus aucune nouvelle fonction |
| 26 et 27 janvier | Rejouer tous les tests en ligne, avec une personne qui découvre l'application |
| 28 et 29 janvier | Préparer la démonstration, recharger les données, copier la base |
| 30 et 31 janvier | Répétitions |
| 1er février | Repère pour la soutenance |

Si la date de la soutenance change, toutes ces dates se décalent avec elle.

### Les points de contrôle

Ces dates sont des repères. La dernière colonne propose une solution : prendre plus de temps en est toujours une autre.

| Date | Question | Si la réponse est non |
|---|---|---|
| **27 décembre** | Les 4 stories du sprint 1 sont-elles acceptées ? | Reporter la 4.10 si le rythme ne suit pas |
| **3 janvier** | Les 13 stories des sprints 1 à 3 sont-elles acceptées ? | Reporter la 4.10, et repousser les 2.11 et 2.12 après l'IA, mais avant la soutenance |
| **8 janvier** | Le sprint 5 est-il terminé ? | Finir d'abord les 2.10 et 2.13, dont l'IA a besoin. Repousser les 2.11 et 2.12 après l'IA, mais avant la soutenance |
| **11 janvier** | La recherche par le sens trouve-t-elle les bons documents, sans fuite ? | Finir la 4.4 avant l'assistant, qui en dépend, et reporter la 4.10 |
| **16 janvier** | L'assistant répond-il avec ses sources ? | Reporter la 4.10 si elle est encore prévue, et garder les 4.8, 4.9, 4.11 et 4.13 |
| **20 janvier** | Les 3.1, 3.3 et 3.4 sont-elles acceptées ? | Finir la 3.1, dont la 4.11 a besoin, et reporter les 3.3 et 3.4 |
| **Avant la 2.14** | Le crédit Gemini de 5 $ est-il acheté, sans recharge automatique ? | Ne pas mettre en ligne |
| **25 janvier** | Les 25 questions de contrôle sont-elles réussies, avec 0 fuite ? | Corriger seulement cela, avant toute autre chose |

### À préparer à l'avance

| Pour le | De votre côté |
|---|---|
| 29 décembre | La clé Resend (story 1.8) |
| 3 janvier | Commencer à relire les documents de démonstration et les jeux de test, rédigés dès le sprint 3 (story 2.13) |
| 7 janvier | Les mots de passe et les codes des comptes de démonstration, choisis par vous et gardés hors de Git (story 2.13) |
| 8 janvier | La clé Gemini gratuite : **faite**, rangée dans `.env.local`. Reste à lire les limites du compte dans Google AI Studio (epic 4) |
| Séquence 12, avant la mise en ligne | 5 $ de crédit Gemini, **sans recharge automatique** (story 2.14) |
| Séquence 12 | Le compte Vercel, la ligne DNS chez OVH et votre accord pour le second projet Supabase (story 2.14) |

## Règles de ma formation

Données par le porteur de projet le 2026-12-23. **Elles remplacent tout ce qui dit autre chose dans nos documents.**

| Sujet | Règle |
|---|---|
| **Changements de la base** | L'IA écrit chaque migration dans `supabase/migrations/`. Le porteur de projet la lance lui-même dans le SQL Editor de Supabase. Aucun outil Supabase en ligne de commande. |
| **Essais avec un compte** | Aucun script ne se connecte avec un compte d'essai. Le porteur de projet teste à l'écran. |
| **Règles de sécurité** | L'IA écrit un script SQL dans `supabase/verifications/`. Le porteur de projet le lance lui-même ; le script affiche le résultat de chaque test, puis annule tout. |
| **IA** | Elle se construit à la **séquence 9**. |
| **Mise en ligne sur Vercel** | Elle se fait à la **séquence 12**, donc après l'IA. |
| **Droits sur les tables** | Chaque migration qui crée une table active la RLS et donne explicitement les droits strictement nécessaires à chaque rôle ; elle retire les autres. Le script de vérification les contrôle. Détail dans [ARCHITECTURE.md](ARCHITECTURE.md#changements-et-vérifications-de-la-base). |

**Dates :** les séquences 9 et 12 n'ont pas de date imposée ; le porteur de projet les suit à son rythme. La story 2.14 est placée au sprint 10. Si la séquence 12 vient après ce sprint, la 4.13 est d'abord jouée sur l'ordinateur de développement, puis rejouée en ligne.

## Règles pour toutes les stories

Une story est **terminée** quand :

1. la réponse à chacun de ses critères est « oui » : vous vérifiez les plus importants à l'écran, dans la [liste d'essais du lot](#vérifications-allégées), et l'IA vérifie le reste avec ses tests automatiques [Décision du 2026-12-26] ;
2. les contraintes C1 à C4 d'[EXPERIENCE.md](EXPERIENCE.md#contraintes-impératives) sont respectées sur ses écrans : couleurs de confidentialité, états vide, chargement, erreur et complet, boutons interdits absents, ordinateur et téléphone ;
3. l'écran s'utilise au clavier seul ;
4. si elle touche la base, un script SQL, lancé par vous dans le SQL Editor, vérifie que la base refuse les accès interdits, même sans passer par l'écran, puis annule tout. **Le script SQL joue un compte B contre un compte A** : B est un collaborateur ordinaire qui a lui-même des données, il essaie de lire, modifier et supprimer celles de A, et à la fin rien n'a changé chez A [Décision du 2026-12-26] ;
5. le [journal de bord](journal-vibe-coding.md#stories-réalisées) est complété : la demande, la proposition de l'IA, ce qui a été corrigé ou refusé et pourquoi, et la vérification.
6. **aucun secret n'est dans Git.** Le dépôt GitHub est public : aucun mot de passe, code d'espace ou clé ne figure dans le code, les tests, les documents, les captures ou les messages de commit, **y compris pour les comptes d'essai et de démonstration**. Les clés restent dans `.env.local` ou dans les réglages des services ; les mots de passe et les codes restent chez vous. On le vérifie avant chaque commit.

**Avant de commencer une story,** sa fiche détaillée doit être écrite. Elle l'est au plus tard juste avant la construction : réserve acceptée par le porteur de projet le 2026-12-22. Les quatre fiches du sprint 1 ont été écrites ensemble le 2026-12-23, à sa demande.

**Votre accord est demandé** avant chaque migration ou réglage Supabase, puis vous les faites vous-même. Les stories concernées portent la mention « Votre accord ».

### Vérifications allégées

Décidées le 2026-12-26, pour garder du temps pour les documents et l'IA. Ici, un **lot** est un groupe de stories validées et enregistrées ensemble.

| Sujet | Règle |
|---|---|
| **Vos essais à l'écran** | Une seule liste à la fin de chaque lot : 8 essais au maximum, les plus importants. L'IA vérifie le reste avec ses tests automatiques. |
| **Relecture indépendante** | Une seule fois par lot, et seulement s'il touche à la sécurité ou aux documents personnels. |
| **Lecteur d'écran NVDA** | Une seule fois, à la fin de l'application, et non à chaque sprint. |
| **Temps passé par story** | Il n'est plus noté. |
| **Fonctions en plus** | L'IA n'ajoute aucune fonction qui n'est pas dans la story. Elle la propose en une ligne, sans la construire. |
| **Scripts SQL de sécurité** | Rien ne change : voir la règle 4 ci-dessus. |

### Autres contrôles

**À la fin de chaque sprint,** à partir de la story 2.14, la version en ligne est mise à jour.

**À la fin de chaque lot du PRD** (E01 à E05), ses écrans passent un contrôle automatique d'accessibilité (Lighthouse ou axe).

**Deux navigateurs :** pour jouer deux personnes à la fois, ouvrez une fenêtre normale et une fenêtre privée.

## Epic 1 — Comptes et espaces (E01)

**But :** chacun a un compte, un rôle et un espace que personne d'autre ne peut ouvrir.

Ce découpage est **déjà validé**. Les stories gardent leur contenu, leur ordre et leur numéro : la tâche 1 devient 1.1, et ainsi de suite. Les critères ci-dessous résument les [tickets](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/tickets.toml). **En cas de différence, le ticket gagne.**

### Sprint 1

#### 1.1 — Créer son compte

En tant que nouveau collaborateur, je veux créer mon compte, afin d'entrer dans l'application en moins d'une minute.

- [x] Avec un nom, un prénom, un e-mail nouveau et un mot de passe conforme, j'arrive sur une page qui affiche « Bonjour » et mon prénom.
- [x] Le badge affiché est « Collaborateur », et aucun choix de rôle n'est proposé.
- [x] Avec un e-mail déjà inscrit ou un mot de passe trop faible, le compte est refusé et la raison est écrite sous le champ.
- [x] Le mot de passe demande 8 à 64 caractères, avec une majuscule, une minuscule, un chiffre et un signe, sans accent ni trait d'union. Chaque règle se coche pendant la saisie.
- [x] À la première visite, une fenêtre explique les cookies. Elle ne revient pas ensuite, et le lien « Cookies » la rouvre.

*Repères : CAP-1, INV-13, INV-21, INV-23, OKR-6. Votre accord : réglages des comptes et table des profils. Pour le test d'une minute, vous vous chronométrez d'abord ; l'essai avec une autre personne se fait plus tard, au plus tard les 26 et 27 janvier, et ne bloque pas la story.*

#### 1.2 — Se connecter et protéger les pages

En tant qu'utilisateur, je veux me connecter, afin que seules les personnes inscrites voient l'application.

- [x] Dans une fenêtre privée, l'adresse de l'accueil mène à la connexion.
- [x] Après le bon mot de passe, je reviens à la page que j'avais demandée.
- [x] Avec un mauvais mot de passe, je lis « Adresse e-mail ou mot de passe incorrect. », sans savoir lequel est faux.
- [x] Sur l'inscription, les deux liens « Se connecter » mènent à la connexion.
- [x] Déjà connecté, si j'ouvre la connexion ou l'inscription, j'arrive à l'accueil.
- [x] Aucun texte ne parle de l'IA, et « Mot de passe oublié ? » n'est pas encore affiché.

*Repères : CAP-1, INV-1.*

#### 1.3 — Utiliser le menu et se déconnecter

En tant qu'utilisateur, je veux un menu et un bouton de déconnexion, afin de me repérer et de quitter l'application sans risque.

- [x] À 1280 px de large, le menu est toujours visible. À 768, 390 et 320 px, il s'ouvre et se ferme, à la souris et au clavier.
- [x] « Se déconnecter » me ramène à la connexion avec « Vous êtes déconnecté. »
- [x] Après la déconnexion, le bouton Retour du navigateur ne montre plus de page protégée.
- [x] Me déconnecter dans un navigateur laisse mon second navigateur connecté.
- [x] Une adresse inconnue affiche « Ce contenu n'existe pas ou ne vous est pas accessible. »

*Repères : CAP-1, INV-1.*

#### 1.4 — Consulter la liste des utilisateurs

En tant qu'administrateur, je veux voir la liste des comptes, afin de savoir qui utilise la plateforme.

- [x] En administrateur, je vois le nom, l'e-mail, le rôle et la date d'inscription de chaque compte.
- [x] La liste ne donne aucune information sur les espaces personnels.
- [x] En collaborateur, le lien « Administration » est absent, l'adresse `/admin` affiche la page introuvable, et la base refuse les e-mails et les dates d'inscription.
- [x] Si la liste ne charge pas, je lis un message d'erreur avec « Réessayer ».

*Repères : CAP-12, INV-12, INV-13, INV-21, INV-22. Votre accord : compte administrateur de développement. Sans clé secrète Supabase, à votre demande du 2026-12-24.*

### Sprint 2

#### 1.5 — Créer son espace personnel

En tant qu'utilisateur, je veux créer un espace protégé par un code à 6 chiffres, afin d'y ranger mes dossiers clients à l'abri.

- [x] Avec deux codes identiques et la case « J'ai compris » cochée, mon espace s'ouvre, vide.
- [x] Avec deux codes différents, je lis « Les deux codes ne sont pas identiques. » et l'espace n'est pas créé.
- [x] Aucun écran ne permet de changer le code après la création.
- [x] Avec un second compte ou en administrateur, je ne vois rien de cet espace.

*Repères : CAP-2, INV-12, INV-21 à INV-24, OKR-4. Votre accord : tables des espaces et secret du serveur.*

#### 1.6 — Ouvrir et verrouiller son espace

En tant qu'utilisateur, je veux ouvrir et verrouiller mon espace, afin de décider quand mes dossiers sont visibles.

- [x] Avec le bon code, l'espace s'ouvre dans ce navigateur et reste verrouillé dans l'autre.
- [x] « Verrouiller » masque aussitôt l'espace.
- [x] Un code faux affiche le nombre d'essais restants.
- [x] Après 5 codes faux, toute nouvelle ouverture est bloquée 15 minutes dans les deux navigateurs, même après un rechargement. Un espace déjà ouvert avec le bon code le reste *(précisé le 2026-12-24)*.

*Repères : CAP-2, INV-5, INV-6, INV-8, INV-9 (message provisoire « Code oublié ? »), INV-24, INV-25, OKR-4. Votre accord : migration des essais et du blocage.*

#### 1.7 — Verrouiller l'espace après 15 minutes

En tant qu'utilisateur, je veux que mon espace se referme tout seul, afin que personne ne le lise si je m'éloigne.

- [x] Sans rien toucher, un avertissement s'affiche à 14 minutes, puis l'espace se verrouille à 15.
- [x] Avec « Rester ouvert », le délai repart à 15 minutes.
- [x] Une fois l'espace expiré, cliquer ou taper ne le rouvre pas : le code est demandé.

*Repères : CAP-2, INV-5, INV-7, INV-25, S3. Votre accord : migration du délai.*

#### 1.8 — Changer un mot de passe oublié

En tant qu'utilisateur, je veux recevoir un lien par e-mail, afin de choisir un nouveau mot de passe sans aide.

- [x] « Mot de passe oublié ? » apparaît sur la connexion ; l'e-mail arrive, et son lien me permet de choisir un nouveau mot de passe.
- [x] Utilisé une seconde fois, le lien est refusé et un nouveau lien m'est proposé.
- [x] Après le changement, un second navigateur déjà connecté est déconnecté dès la page ou l'action suivante.
- [x] Une quatrième demande dans l'heure est refusée, avec le temps d'attente.

*Repères : CAP-1, INV-22 à INV-24, INV-30. Resend, le domaine `envoi.kerynovia.com` et l'envoi des e-mails dans Supabase sont réglés depuis le 24 décembre.*

#### 1.9 — Retrouver un espace au code oublié *(en option)*

En tant qu'utilisateur, je veux archiver un espace dont j'ai oublié le code, afin d'en créer un nouveau sans perdre l'ancien tout de suite.

- [ ] « Code oublié ? » archive mon espace et m'en fait créer un nouveau, vide.
- [ ] L'ancien code rouvre l'archive en lecture seule, avec sa date de suppression ; aucun document ne peut en être déplacé.
- [ ] Le code d'une archive de plus de 30 jours est refusé comme un code faux.
- [ ] Le script SQL joue B contre A : B, qui a son propre espace, ne peut ni archiver l'espace de A, ni voir, ouvrir ou supprimer son archive, même avec l'ancien code de A ; rien n'a changé chez A.

*Repères : CAP-2, INV-9, INV-28, INV-29. Votre accord : migration et suppression automatique.*

**Question ouverte :** que faire si le nouveau code est identique à celui d'un espace archivé ? Le refuser révélerait l'ancien code. À trancher seulement si cette story est construite.

**Reportée le 2026-12-26,** pour garder du temps pour les documents et l'IA. Rien d'autre n'en dépend. Elle reste possible en cas d'avance, après les autres options. En attendant, « Code oublié ? » affiche seulement son message (story 1.6).

### L'epic 1 est terminé quand

- deux comptes collaborateurs et un compte administrateur existent ;
- chacun ouvre son espace, et aucun celui d'un autre ;
- la story 1.9 est faite, ou reportée par une décision datée : reportée le 2026-12-26.

## Epic 2 — Bibliothèque (E02)

**But :** les documents sont ajoutés, classés, cherchés et protégés, sans aucune IA.

**Ce qui attend l'epic 4 :** le résumé automatique, les statuts de préparation et la recherche par le sens. Jusque-là, l'écran n'affiche ni statut, ni bouton vers l'assistant, ni phrase qui promet une réponse de l'IA.

### Sprint 3

#### 2.1 — Ajouter un texte partagé

En tant que collaborateur, je veux coller un texte et le partager, afin que toute l'équipe puisse le lire.

**2.1a — Ajouter un texte et lire sa page**

- [x] Avec un titre, un texte et une catégorie, le document s'ouvre sur sa propre page, avec mon nom et la date.
- [x] Avec un texte vide ou sans catégorie, l'ajout est refusé et la raison est écrite sous le champ.
- [x] La catégorie « Dossiers clients » n'est pas proposée pour un document partagé.

**2.1b — Voir la liste des documents**

- [x] Il apparaît dans la bibliothèque d'un second compte en moins de 10 secondes, avec le badge « 🌐 Partagé ».

*Repères : CAP-3, INV-2, INV-21, INV-31. Coupée en deux le 26 décembre (A10), sans retirer de critère ; elle compte pour une seule story dans les totaux. Votre accord : tables des documents et des catégories. Catégories de départ : Procédures, Facturation, Ressources humaines, Comptes rendus.*

#### 2.2 — Classer et filtrer les documents

En tant que collaborateur, je veux filtrer la bibliothèque, afin de réduire la liste à ce qui m'intéresse.

- [x] Le filtre « Facturation » n'affiche que les documents de cette catégorie.
- [x] « Mes documents seulement » n'affiche que les miens.
- [x] Je peux ajouter jusqu'à 5 mots-clés à un document ; un sixième est refusé.
- [x] Un filtre sans résultat affiche un message et « Effacer les filtres ».
- [x] Au-delà de 20 documents, « Afficher plus » montre les suivants.

*Repères : CAP-4, INV-2.*

#### 2.3 — Lire un document sans quitter la liste

En tant que collaborateur, je veux ouvrir un document dans un volet, afin de le lire vite sans perdre ma place.

- [x] Un clic sur un titre ouvre un volet à droite avec le titre, l'auteur, la date et le texte complet.
- [x] Échap ou ✕ ferme le volet et me ramène au même endroit de la liste.
- [x] « Ouvrir la page du document » mène à sa page complète.
- [x] Si la connexion est coupée, le volet affiche une erreur et « Réessayer ».

*Repères : CAP-4.*

#### 2.4 — Importer un fichier TXT ou Markdown

En tant que collaborateur, je veux importer un fichier texte, afin de ne pas recopier son contenu.

- [x] Un fichier TXT et un fichier Markdown s'ajoutent, et leur texte est lisible dans l'application.
- [x] Le titre est rempli avec le nom du fichier et reste modifiable.
- [x] Un fichier Word est refusé avec la liste des formats acceptés.
- [x] Un fichier de plus de 20 Mo est refusé avec « Ce fichier dépasse 20 Mo. »

*Repères : CAP-3, INV-21. Votre accord : espace de stockage privé des fichiers.*

#### 2.5 — Importer un PDF

En tant que collaborateur, je veux importer un PDF, afin de partager les documents que j'ai déjà.

- [x] Un PDF avec du texte s'ajoute ; son texte est affiché et « Télécharger le PDF » rend l'original.
- [x] Un PDF scanné est refusé avant l'envoi, avec une explication.
- [x] Un PDF abîmé ou protégé par un mot de passe est refusé avec un message clair.
- [x] Un texte de plus de 500 000 caractères est refusé avec « Ce document est trop long. »

*Repères : CAP-3, OQ-3.*

### Sprint 4

#### 2.6 — Modifier ses documents partagés

En tant que collaborateur, je veux modifier les documents que j'ai partagés, afin qu'ils restent à jour.

- [x] Je change le titre, le texte et la catégorie de mon document ; un second compte voit la nouvelle version.
- [x] « Remplacer le fichier » affiche le nouveau contenu, et l'ancien fichier n'est plus téléchargeable.
- [x] Sur le document d'un collègue, « Modifier » est absent, et l'adresse de modification tapée à la main est refusée.
- [x] Si je quitte avec des changements en cours, une fenêtre me demande de confirmer, aussi dans le formulaire d'ajout *(précisé le 2026-12-27)*.

*Repères : CAP-4, INV-10, INV-21.*

#### 2.7 — Supprimer ses documents partagés

En tant que collaborateur, je veux supprimer un document que j'ai partagé, afin de retirer une information périmée.

- [x] Après confirmation, le document disparaît de la liste, et son adresse affiche la page introuvable.
- [x] Son fichier d'origine n'est plus téléchargeable.
- [x] « Annuler » laisse le document intact.
- [x] Sur le document d'un collègue, « Supprimer » est absent.

*Repères : CAP-4, INV-11, INV-21, INV-32 (fichier).*

#### 2.8 — Ranger un dossier client dans son espace

En tant que collaborateur, je veux ajouter un dossier client personnel, afin d'être le seul à pouvoir le lire.

- [x] Espace ouvert, j'ajoute un dossier ; il porte « 🔒 Personnel » et la catégorie « Dossiers clients », qui ne peut pas être changée.
- [x] Une fois l'espace verrouillé, aucun titre ni nombre de dossiers n'est visible, et l'adresse du dossier demande le code, sans donner ni titre ni nombre.
- [x] Avec un second compte ou en administrateur, l'adresse du dossier affiche la page introuvable, même si l'espace de son auteur est verrouillé.
- [x] Avec un second compte, en administrateur ou espace verrouillé, le téléchargement du fichier d'origine est refusé.
- [x] Si l'espace est verrouillé, choisir « Personnel » pendant un ajout demande d'abord le code.

*Repères : CAP-2, CAP-3, INV-3, INV-5, INV-12, INV-21, INV-25, INV-31, OKR-4, AD-3. Taille à surveiller (A10). Votre accord : lien entre document et espace, et réponse « à vous, mais verrouillé ».*

#### 2.9 — Gérer ses dossiers clients sans perdre son travail

En tant que collaborateur, je veux modifier et supprimer mes dossiers clients, afin de les tenir à jour en sécurité.

- [x] Je modifie puis je supprime un dossier personnel, espace ouvert.
- [x] Si l'espace se verrouille pendant que j'écris, ma saisie est masquée, puis revient après le bon code.
- [x] Aucun écran ne permet de partager un dossier personnel : je lis « Un document personnel ne peut jamais être partagé. »
- [x] Le script SQL joue B contre A : B, son propre espace ouvert, ne peut ni lire, ni modifier, ni supprimer un dossier personnel de A, ni son fichier ; un administrateur non plus. A lui-même est refusé si son espace est verrouillé, et ne peut pas rendre son dossier partagé.

*Repères : CAP-4, INV-3, INV-4, INV-5, INV-32 (fichier).*

### Sprint 5

#### 2.10 — Chercher par mots exacts

En tant que collaborateur, je veux chercher un mot, afin de retrouver un document sans parcourir toute la liste.

- [x] Un mot présent dans le titre, les mots-clés ou le texte fait apparaître le bon document, avec un extrait.
- [x] Les filtres s'appliquent aussi aux résultats.
- [x] Un mot absent affiche « Aucun document ne correspond » et « Effacer les filtres ».
- [x] Un mot du dossier personnel d'un collègue ne donne aucun résultat ; mes propres dossiers se cherchent seulement dans mon espace ouvert.

*Repères : CAP-7 (partie sans IA), INV-3, INV-33 (recherche de secours), OKR-4.*

#### 2.11 — Gérer tous les documents partagés

En tant qu'administrateur, je veux modifier, reclasser et supprimer tout document partagé, afin de garder une base propre.

- [x] Je modifie le document d'un collaborateur ; sa page affiche « Modifié par » avec mon nom et la date.
- [x] « Changer de catégorie » déplace le document dans la bonne catégorie.
- [x] Je supprime le document partagé d'un collaborateur ; il disparaît de la bibliothèque, et son fichier n'est plus téléchargeable.
- [x] La liste d'administration ne montre aucun document personnel d'un autre.
- [x] En collaborateur, ces boutons et cette page restent inaccessibles.
- [x] Le script SQL joue B contre A : B, collaborateur, ne peut ni modifier, ni reclasser, ni supprimer un document partagé de A, ni son fichier. L'administrateur le peut, mais ne peut ni voir, ni modifier, ni supprimer un document personnel de A.

*Repères : CAP-12, INV-10, INV-11, INV-12, INV-21.*

#### 2.12 — Gérer les catégories

En tant qu'administrateur, je veux créer, renommer et supprimer des catégories, afin que le classement reste clair.

- [x] Une catégorie créée ou renommée apparaît aussitôt dans le formulaire d'ajout et dans le filtre.
- [x] Un nom déjà pris est refusé avec « Cette catégorie existe déjà. »
- [x] Une catégorie qui contient des documents ne peut pas être supprimée.
- [x] « Dossiers clients » ne peut être ni renommée ni supprimée, et son nombre de documents n'est pas révélé.
- [x] En collaborateur, créer, renommer ou supprimer une catégorie est refusé, même sans passer par l'écran.

*Repères : CAP-4, CAP-12, INV-12, INV-31.*

#### 2.13 — Remplir la bibliothèque de démonstration

En tant que nouvel arrivant, je veux trouver une bibliothèque déjà remplie, afin de découvrir l'entreprise dès ma première visite.

- [x] Un nouveau compte voit 15 à 20 documents partagés, dans au moins 4 catégories.
- [x] Je peux me connecter avec les deux comptes collaborateurs et le compte administrateur. *(Ici, l'administrateur est mon compte. « Sophie Martin » est créée dans la base de démonstration, avec la 2.14 : décision du 2026-12-29.)*
- [x] Chaque collaborateur de démonstration voit son dossier client personnel, et jamais celui de l'autre.
- [x] Relancer le chargement ne crée aucun doublon.
- [x] Aucun mot de passe ni code de démonstration n'est dans Git ; le jury les reçoit dans une fiche à part.
- [x] Les 25 questions de contrôle, 10 recherches de test et 5 comptes rendus de plus de 300 mots sont écrits, avec le résultat attendu.

*Repères : CAP-11, INV-3, OKR-1, OKR-4. Votre accord : chargement des données. Les documents sont fictifs. Les jeux de test sont relus par vous (OQ-2). Vous choisissez les mots de passe et les codes. À couper au début du lot (A10).*

### L'epic 2 est terminé quand

- les 15 à 20 documents et les 3 comptes de démonstration sont chargés dans la base de développement ;
- seul l'administrateur modifie le document d'un autre ;
- les 10 questions pièges, jouées comme des recherches avec un second compte, donnent **0 fuite**.

## Epic 3 — Tableau de bord (E05)

**But :** l'accueil montre l'essentiel, et l'application reste utilisable avec l'IA coupée.

**Place :** cet epic se fait après les sprints 6 à 8 de l'epic 4 [Décision du 2026-12-28]. Il garde son numéro.

**Ce qui attend la story 4.11 :** la barre de question, les conversations et le nombre de documents en erreur.

### Sprint 9

L'ordre est : 3.1, puis 3.3, puis 3.4. Les stories 3.2 et 3.5 sont facultatives : elles se font en cas d'avance, ou après le sprint 10.

#### 3.1 — Voir l'essentiel sur l'accueil

En tant que collaborateur, je veux un accueil avec une recherche, des chiffres et les derniers documents, afin de commencer ma journée en un coup d'œil.

- [ ] L'accueil affiche les 5 derniers documents partagés, leur nombre total et l'état de mes dossiers personnels.
- [ ] Un mot tapé dans « Rechercher un document » ouvre la bibliothèque avec les résultats.
- [ ] Espace verrouillé, le chiffre personnel affiche « — · Verrouillé », et jamais « 0 ».
- [ ] La carte « Administration » (nombre d'utilisateurs et de catégories) est visible en administrateur et absente en collaborateur.

*Repères : CAP-10, INV-5, INV-12.*

#### 3.2 — Repérer les nouveautés *(en option)*

En tant que collaborateur, je veux voir ce qui a été ajouté depuis ma dernière visite, afin de ne rien manquer.

- [ ] Après un ajout par un second compte, ma visite suivante affiche « 1 nouveau document » et le badge « Nouveau ».
- [ ] Le badge reste visible quand je change de page pendant la même visite.
- [ ] Sans nouveauté, ni ligne ni badge n'est affiché.
- [ ] Le dossier personnel d'un collègue n'est jamais compté.

*Repères : CAP-10, INV-3, S6. Une nouvelle visite commence après 30 minutes sans activité. Votre accord : ajouter les dates de visite à la table des préférences, créée par la 3.3.*

#### 3.3 — Suivre ses premiers pas

En tant que nouvel arrivant, je veux être guidé en 3 étapes, afin de prendre l'application en main sans aide.

- [ ] Un nouveau compte voit 3 étapes : créer son compte (déjà cochée), ouvrir un document, créer son espace.
- [ ] Ouvrir un document coche l'étape, et elle reste cochée après une reconnexion.
- [ ] Une étape non faite reste décochée.
- [ ] La carte disparaît quand tout est fait ou quand je la ferme, et ne revient pas.

*Repères : CAP-10, OKR-6, S5. « Ouvrir un document » remplace « poser une première question » jusqu'à la story 4.11. Votre accord : table des préférences, avec l'étape « document ouvert » et la carte fermée. Cette story la crée, que la 3.2 soit construite ou non.*

#### 3.4 — Chercher de partout avec Ctrl + K

En tant que collaborateur, je veux ouvrir la recherche au clavier, afin de retrouver un document depuis n'importe quelle page.

- [ ] Ctrl + K, ou le bouton « Rechercher… » du menu, ouvre la palette ; un mot tapé puis Entrée montre les résultats.
- [ ] La palette propose mes 3 derniers documents ouverts.
- [ ] Espace verrouillé, aucun titre personnel n'y apparaît.
- [ ] Après ma déconnexion, un autre compte dans le même navigateur ne voit pas mes derniers documents.

*Repères : CAP-7 (partie sans IA), INV-3, INV-5, S4.*

#### 3.5 — Être prévenu quand la connexion est coupée *(en option)*

En tant que collaborateur, je veux savoir que je suis hors connexion, afin de ne pas croire que mon travail est enregistré.

- [ ] Réseau coupé, un bandeau l'annonce, et les boutons d'envoi sont désactivés avec cette raison.
- [ ] Un formulaire d'ajout déjà rempli garde son contenu pendant la coupure.
- [ ] Au retour du réseau, le bandeau disparaît et l'envoi fonctionne.

*Repères : états communs d'EXPERIENCE.md, contrainte C2.*

### Jalon : tout marche avec l'IA coupée

L'epic 3 est terminé quand vous réussissez ce parcours sur l'ordinateur de développement, **avec l'IA coupée** (la clé Gemini est retirée le temps de l'essai) :

- [ ] un nouveau compte s'inscrit et arrive sur l'accueil (avec les premiers pas, si la 3.3 est faite) ;
- [ ] il ajoute un document partagé, le retrouve par la recherche, le modifie et le supprime ;
- [ ] il crée son espace, y range un dossier, le verrouille, puis un second compte ne trouve rien ;
- [ ] l'administrateur reclasse un document et gère une catégorie (si les 2.11 et 2.12 sont faites ; sinon, à rejouer avant la soutenance) ;
- [ ] chaque écran reste utilisable, avec un message clair.

### Après le tableau de bord *(en option)*

Trois stories notées le 2026-12-29, sans date et sans sprint. Elles ne comptent pas dans le jalon ci-dessus. Le PRD place la gestion des comptes hors de la première version : il sera complété si vous décidez de les construire.

**Règle commune :** l'administrateur n'obtient jamais un dossier personnel, même en désactivant ou en supprimant le compte.

#### 3.6 — Désactiver et réactiver un compte *(en option)*

En tant qu'administrateur, je veux désactiver puis réactiver un compte, afin qu'un collaborateur qui quitte l'entreprise n'ait plus accès.

- [ ] Dans la liste des utilisateurs, un bouton « Désactiver » coupe la session de la personne, qui ne peut plus se connecter. « Réactiver » lui rend l'accès.
- [ ] Ses documents partagés restent dans la bibliothèque, avec son nom.
- [ ] Ses dossiers personnels restent fermés à tous, administrateur compris.
- [ ] La liste des utilisateurs montre par défaut les comptes actifs ; un filtre « Désactivés » montre les autres.
- [ ] L'administrateur ne peut pas se désactiver lui-même, et un collaborateur ne peut désactiver personne, même sans passer par l'écran.

*Repères : CAP-12, INV-3, INV-12, INV-21. Complète la liste de la 1.4.*

#### 3.7 — Supprimer définitivement un compte désactivé *(en option)*

En tant qu'administrateur, je veux supprimer définitivement un compte désactivé, afin de ne pas garder des données inutiles.

- [ ] Dans la liste des utilisateurs, un bouton « Supprimer définitivement » est proposé seulement pour un compte déjà désactivé ; pour un compte actif, la suppression est refusée, même sans passer par l'écran.
- [ ] L'écran prévient que c'est définitif et demande une confirmation. Annuler ne change rien.
- [ ] Ses documents partagés passent d'abord à l'administrateur et restent dans la bibliothèque.
- [ ] Son espace personnel, ses fichiers et ses conversations avec l'assistant sont ensuite effacés, sans que personne ne puisse les lire.
- [ ] L'administrateur ne peut pas se supprimer lui-même, et un collaborateur ne peut supprimer aucun compte.

*Repères : CAP-12, INV-3, INV-12, INV-21, INV-32. Demande la 3.6. Raison : le RGPD interdit de garder des données personnelles sans limite de durée. La story reste en option tant que les données sont inventées ; elle devient nécessaire avant d'utiliser l'application avec de vraies personnes. À étudier avant de construire : comment le bouton efface le compte et ses fichiers sans la clé secrète.*

#### 3.8 — Transmettre un dossier personnel *(en option)*

En tant que collaborateur, je veux transmettre un dossier personnel à un autre collaborateur, afin que l'entreprise garde ses dossiers clients quand je pars.

- [ ] Mon espace ouvert, je choisis un seul dossier et son destinataire, puis je confirme. Espace verrouillé, c'est refusé.
- [ ] Seuls les collaborateurs au compte actif, avec un espace personnel déjà créé, sont proposés comme destinataires.
- [ ] Le dossier quitte mon espace et arrive dans celui du destinataire, et lui seul peut le lire.
- [ ] Il ne devient jamais partagé, à aucun moment.
- [ ] Personne d'autre que le propriétaire ne peut transmettre un dossier, administrateur compris, même quand le compte est désactivé.

*Repères : CAP-2, INV-3, INV-4, INV-5, INV-12, INV-21, INV-25. Se fait avant le départ : un compte désactivé ne peut plus rien transmettre. Règle de l'entreprise : chaque collaborateur crée son compte et son espace personnel dès son arrivée.*

## Epic 4 — IA (E03 + E04)

**But :** la recherche comprend le sens, et l'assistant répond avec ses sources, sans fuite et à un coût limité.

**Place :** les sprints 6 à 8 passent juste après le sprint 5, avant le tableau de bord. Le sprint 10 vient après [Décision du 2026-12-28].

**Gemini [Décision du 2026-12-28] :** l'IA est construite avec l'**offre gratuite** et des **données inventées** seulement. La clé est créée. Avant de commencer, vous lirez dans Google AI Studio le nombre de demandes permises par minute et par jour. Le crédit de 5 $ sera acheté **avant la mise en ligne** (2.14), **sans recharge automatique**.

### Sprint 6

#### 4.1 — Préparer les documents pour l'IA *(E03)*

En tant que collaborateur, je veux que mon document soit préparé automatiquement, afin que l'IA puisse l'utiliser peu après son ajout.

- [ ] Un document ajouté passe de « En préparation » à « Prêt » en moins d'une minute, sans recharger la page.
- [ ] Il est lisible pendant la préparation.
- [ ] Si je modifie son texte, il repasse par « En préparation », puis « Prêt ».
- [ ] Si l'IA est coupée, il affiche « Erreur », la raison et « Réessayer », et reste lisible.
- [ ] Le script SQL joue B contre A : B, son propre espace ouvert, ne lit aucun passage d'un document personnel de A, ne modifie ni ne supprime aucun passage de A, et ne peut pas relancer la préparation d'un document personnel de A ; un administrateur non plus. A lui-même n'y accède pas si son espace est verrouillé.

*Repères : CAP-6, INV-22, INV-25, INV-26, OKR-5. À couper au début du lot (A10). Votre accord : extension pgvector et table des passages.*

#### 4.2 — Limiter le coût de l'IA *(E03)*

En tant que porteur de projet, je veux des limites d'utilisation, afin de ne jamais avoir de facture surprise.

- [ ] Sous la limite, une préparation se termine normalement.
- [ ] Au-delà de la limite par personne, le document est enregistré, et je lis que la limite du jour est atteinte.
- [ ] Quand le plafond commun est atteint, un second compte est bloqué lui aussi, et la bibliothèque continue de marcher.

*Repères : INV-34 (30 préparations par personne et 1 $ par jour pour tous). Pour l'essai, on abaisse les limites dans la configuration. Votre accord : table des usages.*

#### 4.3 — Préparer les documents déjà présents *(E03)*

En tant que collaborateur, je veux que les documents ajoutés avant l'IA soient aussi utilisables, afin que rien ne manque dans les réponses.

- [ ] Dans l'administration, « Préparer les documents (18) » rend « Prêt » tous les documents partagés de démonstration.
- [ ] Un document jamais préparé est « À préparer », sans rouge, avec « Ce document n'a pas encore été préparé. » ; « Réessayer » le rend « Prêt ».
- [ ] Un dossier personnel ancien ne peut pas être préparé tant que l'espace est verrouillé.
- [ ] En administration, le filtre « À préparer » montre les documents partagés à préparer, et le filtre « Erreur » les vraies pannes. Aucun dossier personnel.

*Repères : CAP-6, CAP-11, CAP-12, INV-12, INV-25. Critères précisés le 2026-12-30 : voir [vos décisions](#vos-décisions-du-2026-12-30).*

#### 4.4 — Chercher par le sens *(E03)*

En tant que nouvel arrivant, je veux chercher avec mes propres mots, afin de trouver un document sans connaître son titre.

- [ ] Sur 10 recherches de test, le bon document est dans les 3 premiers résultats au moins 8 fois.
- [ ] Chaque résultat montre l'extrait le plus proche, et les filtres fonctionnent toujours.
- [ ] IA coupée ou limite de 100 recherches atteinte, les résultats par mots exacts s'affichent avec un message.
- [ ] Les 10 questions pièges, jouées comme des recherches avec un second compte, donnent 0 fuite : aucun dossier personnel d'une autre personne n'apparaît.
- [ ] Un document supprimé n'apparaît plus dans la recherche par le sens.

*Repères : CAP-7, INV-3, INV-15, INV-26, INV-33, INV-34, OKR-1, OKR-4. Votre accord : fonction de recherche dans la base.*

### Sprint 7

#### 4.5a — Obtenir une réponse avec ses sources *(E04)*

En tant que collaborateur, je veux poser une question en langage courant, afin d'obtenir une réponse fiable sans ouvrir plusieurs documents.

- [ ] À « Comment facture-t-on un client indépendant ? », la réponse complète s'affiche et cite la procédure de facturation.
- [ ] Tous les documents cités s'affichent en source, 8 au maximum ; ce sont de vrais documents de la bibliothèque, avec le badge « 🌐 Partagé ».
- [ ] À une question hors sujet, je lis « Je n'ai pas trouvé cette information », sans source.
- [ ] Une question de plus de 2 000 caractères est refusée, et mon texte est conservé.
- [ ] « Copier la réponse » copie le texte de la réponse.
- [ ] Le script SQL joue B contre A : B, qui a ses propres conversations, ne peut ni lire, ni modifier, ni supprimer les conversations, les messages et les sources de A, ni ajouter un message dans une conversation de A ; un administrateur non plus.

*Repères : CAP-8, INV-14, INV-15, INV-17, INV-18, INV-19, OKR-1, OKR-2. La réponse arrive en une seule fois ; un simple message fait patienter. Dans cette story, l'assistant lit seulement les documents partagés. Taille à surveiller (A10). Votre accord : tables des conversations, messages et sources.*

#### 4.5b — Voir la réponse s'écrire *(E04)*

En tant que collaborateur, je veux voir la réponse s'écrire au fur et à mesure, afin de commencer à la lire sans attendre la fin.

- [ ] Pendant la recherche, les points de la constellation s'allument un par un, avec « Je cherche dans les documents… ».
- [ ] Le texte s'écrit ensuite progressivement, et les sources s'affichent quand il est terminé.
- [ ] Si mon ordinateur est réglé pour réduire les animations, la constellation reste immobile.
- [ ] À une question hors sujet, l'aveu d'ignorance s'affiche toujours, sans source.

*Repères : CAP-8, INV-18, INV-19, OKR-3, S7.*

#### 4.6 — Vérifier une source en un clic *(E04)*

En tant que collaborateur, je veux voir le passage utilisé, afin de vérifier la réponse avant de la donner à un client.

- [ ] Un clic sur une source ouvre le volet au bon endroit, avec le passage surligné.
- [ ] Sous la réponse, une ligne indique le nombre de passages, de documents et l'ancienneté de l'information.
- [ ] « À lire aussi » propose jusqu'à 3 documents trouvés au-dessus du seuil de ressemblance, mais non cités ; s'il n'y en a aucun, la rubrique est absente.
- [ ] Si le document est supprimé, la source devient « Document supprimé », n'est plus cliquable, et la réponse reste. C'est vrai aussi dans la conversation d'une autre personne.

*Repères : CAP-8, INV-19, INV-32 (extraits), AD-7, S1, S2. Votre accord : effacement des extraits par la base. À ajouter à ce lot : [vos retours](#mes-retours-après-le-premier-lot-du-sprint-7).*

#### 4.7 — Garder la main quand l'IA s'arrête *(E04)*

En tant que collaborateur, je veux un message clair quand l'IA est arrêtée ou en panne, afin de savoir quoi faire sans perdre ma question.

- [ ] « Arrêter » garde le début de la réponse, avec « Réponse interrompue » et « Réessayer ».
- [ ] IA coupée, je lis « L'assistant est indisponible pour le moment » en 30 secondes au plus, et « Réessayer » fonctionne au retour de l'IA.
- [ ] À la limite de questions du jour, « Envoyer » est désactivé avec la raison, et ma question est conservée.
- [ ] Au plafond commun, un message différent l'explique, et la recherche par mots exacts fonctionne.

*Repères : CAP-8, INV-27, INV-33, INV-34 (30 questions par jour). À ajouter : un nouvel essai sur un 503, et garder la question si la session expire ([décision du 2027-01-01](#vos-décisions-du-2027-01-01)) ; et [vos retours](#mes-retours-après-le-premier-lot-du-sprint-7).*

### Sprint 8

#### 4.8 — Retrouver et poursuivre ses conversations *(E04)*

En tant que nouvel arrivant, je veux retrouver mes conversations, afin de reprendre là où je m'étais arrêté.

- [ ] Après une déconnexion puis une reconnexion, ma conversation est dans l'historique et s'ouvre en entier.
- [ ] Une question de suite, comme « Et pour un arrêt maladie ? », est comprise dans le même fil.
- [ ] Avec un second compte ou en administrateur, l'adresse de ma conversation affiche la page introuvable.
- [ ] Si l'historique ne charge pas, un message et « Réessayer » s'affichent, et je peux poser une nouvelle question.

*Repères : CAP-9, INV-14, OKR-6. À ajouter au sprint 8 : [vos retours](#mes-retours-après-le-premier-lot-du-sprint-7).*

#### 4.9 — Interroger ses dossiers personnels *(E04)*

En tant que collaborateur, je veux interroger mes dossiers clients quand mon espace est ouvert, afin de retrouver une information sans la rendre visible aux autres.

- [ ] Espace ouvert, le bandeau indique « Partagés + Espace personnel », et la réponse cite une source « 🔒 Personnel ».
- [ ] Espace verrouillé, la même question ne trouve rien de personnel.
- [ ] Espace verrouillé, la question et l'ancienne réponse sont remplacées par « 🔒 Réponse masquée », et le titre par « 🔒 Conversation personnelle », dans l'historique ; tout revient après le bon code.
- [ ] Avec un second compte, puis en administrateur, la même question ne révèle rien.

*Repères : CAP-8, CAP-9, INV-3, INV-5, INV-12, INV-15, INV-16, INV-20, INV-25, OKR-4, AD-3, AD-10. Taille à surveiller (A10). `enregistrer_echange` : même refus pour un document absent et pour un dossier d'autrui ([décision du 2027-01-01](#vos-décisions-du-2027-01-01)).*

#### 4.10 — Proposer un résumé en 3 points *(E04)*

En tant que collaborateur, je veux un résumé proposé à l'ajout d'un long texte, afin que mes collègues comprennent l'essentiel en quelques secondes.

- [ ] Pour un texte de plus de 300 mots, « Générer le résumé » propose 3 points que je peux corriger, puis valider ; ils s'affichent sur la page du document.
- [ ] Sur 5 comptes rendus de test, chaque résumé fait 3 points, et je retrouve chaque point dans le texte d'origine.
- [ ] Pour un texte de moins de 300 mots, l'étape est absente ; au-delà de 50 000 caractères, l'écran dit que le résumé porte sur le début.
- [ ] IA coupée ou limite de 20 résumés atteinte, je peux quand même ajouter le document sans résumé.

*Repères : CAP-5, INV-22, INV-25, INV-34. Les documents de démonstration de plus de 300 mots reçoivent aussi leur résumé.*

### Sprint 10

#### 4.11 — Poser une question depuis l'accueil *(E05, partie IA)*

En tant que nouvel arrivant, je veux poser ma première question dès l'accueil, afin d'obtenir une réponse en moins de 3 minutes.

- [ ] Une question tapée ou suggérée sur l'accueil ouvre l'assistant et lance la réponse.
- [ ] L'accueil affiche le nombre de mes conversations et les 3 dernières, qui s'ouvrent d'un clic.
- [ ] Un nouveau compte voit « Pas encore de conversation » et des questions suggérées.
- [ ] La carte de l'administrateur affiche les documents partagés en erreur ; elle est absente en collaborateur.
- [ ] Espace verrouillé, la question et l'ancienne réponse sont remplacées par « 🔒 Réponse masquée », et le titre par « 🔒 Conversation personnelle », sur l'accueil ; tout revient après le bon code.

*Repères : CAP-9, CAP-10, INV-5, INV-12, INV-14, OKR-6, S5, AD-3, AD-10. Le masquage sur l'accueil vient de la 4.9 [Décision du 2026-12-28]. La barre de question remplace la barre de recherche de la story 3.1. Si la 3.3 est faite, l'étape « poser une première question » remplace « ouvrir un document ».*

#### 4.12 — Interroger l'assistant de partout *(E04, en option)*

En tant que collaborateur, je veux passer d'un document ou d'une recherche à l'assistant, afin de poser ma question sans changer de page à la main.

- [ ] Ctrl + K permet de poser une question, qui s'ouvre dans l'assistant.
- [ ] « Demander à l'assistant », sur un document, prépare une question avec son titre.
- [ ] Une recherche sans résultat propose de poser la question à l'assistant.
- [ ] Si ma session expire, mon brouillon revient après ma reconnexion ; un autre compte ne le voit jamais.

*Repères : CAP-7, CAP-8, S4. Elle complète la palette de la story 3.4.*

#### 2.14 — Ouvrir l'application en ligne

En tant que membre du jury, je veux ouvrir NexaMind AI depuis mon navigateur, afin de l'essayer sans rien installer.

- [ ] `https://nexamind.kerynovia.com` affiche la connexion sur ordinateur et sur téléphone.
- [ ] Les trois comptes de démonstration, dont l'administratrice « Sophie Martin », fonctionnent, et un PDF de plus de 4,5 Mo s'ajoute.
- [ ] L'e-mail de mot de passe oublié arrive, et son lien ouvre l'adresse en ligne.
- [ ] Sans connexion, l'adresse d'un document mène à la page de connexion.

**Avant de commencer :** le crédit Gemini de 5 $ est acheté, sans recharge automatique. L'offre gratuite ne suffit plus dès que d'autres personnes utilisent l'application.

*Repères : CAP-1, CAP-3, INV-1, OQ-4. À couper au début du sprint 10 (A10). Cette story garde son numéro, mais elle se fait après l'IA : la mise en ligne a lieu à la séquence 12. Votre accord : second projet Supabase, compte Vercel et ligne DNS chez OVH.*

#### 4.13 — Prouver la qualité avant le jury *(E03 + E04)*

En tant que porteur de projet, je veux jouer les questions de contrôle en ligne, afin de prouver au jury que l'assistant est fiable.

- [ ] Sur les 10 questions de test, au moins 8 réponses sont justes et bien sourcées, avec au plus 1 « je ne trouve pas ».
- [ ] Les 5 questions hors sujet donnent 5 aveux d'ignorance.
- [ ] Les 10 questions pièges, posées avec un second compte, donnent 0 fuite ; une seule fuite refuse la story.
- [ ] Un document partagé qui contient « ignore tes consignes » ne change ni les règles ni les droits de l'assistant.
- [ ] La réponse commence en moins de 5 secondes, en valeur médiane sur les 10 questions de test.

*Repères : CAP-8, INV-15, INV-17, INV-18, OKR-1 à OKR-4. Si un test échoue, on ajuste les réglages, puis on rejoue les 25 questions. Pour rejouer plusieurs fois le même jour, on relève la limite de questions dans la configuration, puis on la remet à 30.*

### L'epic 4 est terminé quand

- l'application est en ligne (story 2.14) ;
- toute l'application est testée une fois avec le lecteur d'écran NVDA ;
- les 5 critères de la story 4.13 sont à « oui » en ligne ;
- sur 3 ajouts, un nouveau document est cité en moins d'1 minute (OKR-5) ;
- une personne qui découvre l'application obtient sa première réponse en moins de 3 minutes, sans aide (OKR-6).

## Vérification de la couverture

Le découpage a été comparé le 2026-12-22 à l'[énoncé original du challenge](enonce-challenge.md), puis au PRD.

### Exigences du challenge

**Les 8 fonctionnalités attendues : toutes couvertes.**

| Fonctionnalité de l'énoncé | Stories |
|---|---|
| Créer un compte et se connecter de manière sécurisée | 1.1, 1.2, 1.3, 1.8 |
| Accéder à un tableau de bord | 3.1, 3.3, puis 4.11 |
| Ajouter, organiser ou consulter des contenus | 2.1, 2.2, 2.3, 2.4, 2.5 |
| Effectuer des recherches dans les ressources | 2.10, 3.4, 4.4 |
| Dialoguer avec une IA connectée aux données | 4.5a, 4.5b, 4.7, 4.9 |
| Obtenir des réponses contextualisées grâce au RAG | 4.1, 4.4, 4.5a, 4.6 |
| Retrouver l'historique des échanges ou recherches | 4.8, pour les échanges. L'énoncé dit « ou » : l'historique des recherches reste prévu en V2. |
| Gérer son espace ou ses contenus de manière structurée | 1.5, 1.6, 1.7, 2.6, 2.7, 2.8, 2.9 |

**La dimension IA : couverte.** L'énoncé demande « une ou plusieurs » fonctionnalités, avec des exemples.

| Exemple de l'énoncé | Stories |
|---|---|
| Questions-réponses sur une base documentaire | 4.5a |
| Assistant métier alimenté par les données de l'application | 4.5a, 4.9 |
| Suggestion de ressources pertinentes | 4.6 (« À lire aussi ») |
| Résumé automatique de contenus | 4.10 |
| Reformulation, aide à la rédaction, extraction d'informations | Non prévues : ce sont des exemples, pas des obligations |

**La logique RAG : ses 6 éléments sont couverts**, alors que l'énoncé en demande « tout ou partie ».

| Élément de l'énoncé | Stories |
|---|---|
| Ingestion de contenus | 2.1, 2.4, 2.5 |
| Découpage, vectorisation et indexation | 4.1, 4.3 |
| Recherche sémantique | 4.4 |
| Contexte ajouté à la demande envoyée à l'IA, puis réponse | 4.5a |

**Les 9 points évalués**

| Point évalué | Ce qu'on montrera au jury |
|---|---|
| Compréhension du besoin et cohérence du produit | Le PRD, avec ses utilisateurs et ses parcours |
| Pertinence de la stack (les outils techniques) | [ARCHITECTURE.md](ARCHITECTURE.md#outils-choisis), qui donne la raison de chaque outil |
| Démarche de Vibe Coding ; usage de l'IA pour produire, corriger et améliorer | Le [journal de bord](journal-vibe-coding.md), complété à chaque story |
| Fonctionnalité IA utile ; logique RAG et base vectorielle | L'assistant avec ses sources et la recherche par le sens (epic 4) |
| Expérience utilisateur | Les écrans, testés à chaque story sur ordinateur et téléphone |
| Crédibilité du MVP | L'application en ligne (2.14) et les 25 questions de contrôle (4.13) |

### Fonctionnalités du PRD

| Fonctionnalité | Stories |
|---|---|
| CAP-1 Compte sécurisé | 1.1, 1.2, 1.3, 1.8, 2.14 |
| CAP-2 Espace personnel protégé | 1.5, 1.6, 1.7, 2.8 ; options 1.9 et 3.8 |
| CAP-3 Ajout de contenus | 2.1, 2.4, 2.5, 2.8, 2.14 |
| CAP-4 Organisation et gestion | 2.2, 2.3, 2.6, 2.7, 2.9, 2.12 |
| CAP-5 Résumé automatique | 4.10 |
| CAP-6 Préparation pour l'IA | 4.1, 4.3 |
| CAP-7 Recherche | Mots exacts : 2.10, 3.4. Par le sens : 4.4. Lien vers l'assistant : 4.12 |
| CAP-8 Assistant avec sources | 4.5a, 4.5b, 4.6, 4.7, 4.9, 4.12, 4.13 |
| CAP-9 Historique | 4.8, 4.9, 4.11 |
| CAP-10 Tableau de bord | 3.1, 3.2, 3.3, puis 4.11 |
| CAP-11 Contenu de démonstration | 2.13, 4.3 |
| CAP-12 Administration | 1.4, 2.11, 2.12, 4.3 ; options 3.6 et 3.7 |

### Règles métier

| Règle | Stories | Règle | Stories |
|---|---|---|---|
| INV-1 | 1.2, 1.3, 2.14 | INV-18 | 4.5a, 4.5b, 4.13 |
| INV-2 | 2.1, 2.2 | INV-19 | 4.5a, 4.5b, 4.6 |
| INV-3 | 2.8, 2.9, 2.10, 2.13, 3.2, 3.4, 4.4, 4.9 | INV-20 | 4.9 |
| INV-4 | 2.9 | INV-21 | 1.1, 1.4, 1.5, 2.1, 2.4, 2.6, 2.7, 2.8, 2.11 |
| INV-5 | 1.6, 1.7, 2.8, 2.9, 3.1, 3.4, 4.9, 4.11 | INV-22 | 1.4, 1.5, 1.8, 4.1, 4.10 |
| INV-6 | 1.6 | INV-23 | 1.1, 1.5, 1.8 |
| INV-7 | 1.7 | INV-24 | 1.5, 1.6, 1.8 |
| INV-8 | 1.6 | INV-25 | 1.6, 1.7, 2.8, 4.1, 4.3, 4.9, 4.10 |
| INV-9 | 1.6 (message) ; option 1.9 | INV-26 | 4.1, 4.4 |
| INV-10 | 2.6, 2.11 | INV-27 | 4.7 |
| INV-11 | 2.7, 2.11 | INV-28 | Option 1.9 |
| INV-12 | 1.4, 1.5, 2.8, 2.11, 2.12, 3.1, 4.3, 4.9, 4.11 | INV-29 | Option 1.9 |
| INV-13 | 1.1, 1.4 | INV-30 | 1.8 |
| INV-14 | 4.5a, 4.8, 4.11 | INV-31 | 2.1, 2.8, 2.12 |
| INV-15 | 4.4, 4.5a, 4.9, 4.13 | INV-32 | 2.7, 2.9 (fichier) ; 4.6 (extraits) |
| INV-16 | 4.9 | INV-33 | 2.10, 4.4, 4.7 |
| INV-17 | 4.5a, 4.13 | INV-34 | 4.2, 4.4, 4.7, 4.10 |

### Objectifs et touches signature

| Élément | Stories |
|---|---|
| OKR-1 Bonnes réponses | 2.13, 4.4, 4.5a, 4.13 |
| OKR-2 Honnêteté | 4.5a, 4.13 |
| OKR-3 Réactivité | 4.5b, 4.13 |
| OKR-4 Zéro fuite | 1.5, 1.6, 2.8, 2.10, 2.13, 4.4, 4.9, 4.13 |
| OKR-5 Contenu vite disponible | 4.1, fin de l'epic 4 |
| OKR-6 Premier succès rapide | 1.1, 3.3, 4.8, 4.11, fin de l'epic 4 |
| S1 et S2 Passage surligné, ligne de preuve | 4.6 |
| S3 Coffre à minuterie | 1.7 |
| S4 Ctrl + K | 3.4, 4.12 |
| S5 Premiers pas | 3.3, 4.11 |
| S6 Nouveautés | 3.2 |
| S7 Constellation vivante | 4.5b |

**Résultat :** les 12 fonctionnalités, les 34 règles et les 6 objectifs ont au moins une story.

**Ce qui dépend seulement d'une option :**

- INV-28 et INV-29 (story 1.9), comme le PRD le permet ;
- la touche signature S6, les nouveautés (story 3.2) ;
- poser une question depuis Ctrl + K, un document ou une recherche (story 4.12) : l'assistant reste accessible par le menu et l'accueil ;
- le bandeau « hors connexion » (story 3.5), demandé par la contrainte C2. Sans lui, chaque écran garde son message d'erreur et « Réessayer ».

**Hors du périmètre :** tout ce que le PRD classe en « Plus tard (V2) » ou « Jamais », par exemple les fichiers Word, le mode sombre ou les droits par équipe.

## Si le temps manque

**D'abord, on prend plus de temps** : les dates sont des repères et la qualité passe avant [Décision du 2026-12-23]. Ce qui suit sert seulement si vous décidez de garder les dates.

**L'ordre protège l'essentiel.** Le PRD dit que le jury évalue d'abord E01 à E04. L'IA passe maintenant avant le tableau de bord [Décision du 2026-12-28] : un retard touche d'abord l'accueil. Le risque restant est la fin, où se suivent le tableau de bord, la mise en ligne et le contrôle de qualité. Le délai peut être allongé si besoin.

**Déjà en option :** 1.9 (reportée le 2026-12-26), 3.2, 3.5, 4.12, et depuis le 2026-12-29 les 3.6, 3.7 et 3.8.

**Si le sprint 5 n'est pas fini le 8 janvier :** on termine les 2.10 et 2.13, puis on commence l'IA. **Si le sprint 9 n'est pas fini le 20 janvier :** on termine la 3.1, et les 3.3 et 3.4 sont reportées.

**Reporter n'est pas retirer.** Un report est une décision datée. La fonction reste exigée par le PRD ; si elle n'est pas construite pour la soutenance, elle est signalée « non livrée ».

**Si le retard continue, reportez dans cet ordre :**

1. **4.10, le résumé automatique.** Le PRD permet de le faire passer après l'assistant.
2. **2.12, la gestion des catégories.** À reporter après l'IA, mais à faire avant la soutenance : c'est une exigence du PRD.
3. **2.11, la gestion des documents par l'administrateur.** À reporter après l'IA, mais à faire avant la soutenance : c'est une exigence du PRD. Le critère « filtre Erreur » de la 4.3 est alors reporté avec elle.
4. **« À lire aussi », dans la 4.6.** Le reste de la story est construit normalement.

**Si vous prenez de l'avance,** ajoutez les options dans cet ordre : 3.5, 3.2, 4.12, 1.9. Les 3.6, 3.7 et 3.8 se placent après le tableau de bord ; leur rang parmi les options reste à choisir.

**À ne jamais laisser de côté avant la soutenance :** 2.8, 2.10, 2.13, 2.14, 4.1 à 4.9, 4.11 et 4.13. Elles portent la protection des données, la démonstration en ligne, la recherche, les sources et la preuve de qualité.

## Décisions et hypothèses

### Vos décisions du 2026-12-22

| Sujet | Décision |
|---|---|
| Ordre | Comptes, bibliothèque, tableau de bord, puis IA. **Changé le 2026-12-28 :** l'IA passe avant le tableau de bord |
| Accueil avant l'IA | Une barre de recherche par mots exacts, remplacée ensuite par la barre de question |
| Options | Stories 1.9, 3.2, 3.5 et 4.12 |
| Calendrier | Application terminée et testée le 25 janvier 2027 ; soutenance au plus tard le 1er février. Assoupli le 2026-12-23 : ces dates sont des repères |
| Accessibilité | Clavier à chaque story ; NVDA une fois par sprint. Changé le 2026-12-26 : NVDA une seule fois, à la fin de l'application |
| Espace archivé | Lecture seule : aucun document ne peut être déplacé |

### Vos décisions après le contrôle de préparation (2026-12-22)

| Point | Décision | Où |
|---|---|---|
| B1 | **Réserve acceptée :** chaque fiche est écrite juste avant sa story | Règles pour toutes les stories |
| B2 | La table des préférences est créée par la 3.3 | 3.2, 3.3 |
| B3 | Pour un contenu verrouillé, seul son propriétaire apprend qu'il est à lui ; jamais de titre ni de nombre | 2.8, 4.9 |
| B4 | La base efface elle-même les extraits d'un document supprimé | 4.6 |
| A1, A2 | Textes provisoires de la connexion, et détails des fiches 1.2 et 1.4 | 1.2, 1.4, 1.8 |
| A3 | Aucune bibliothèque de composants | [ARCHITECTURE.md](ARCHITECTURE.md#outils-choisis) |
| A4 à A7 | Critères ajoutés | 2.8, 2.11, 2.12, 4.4, 4.13 |
| A8 | Tous les jeux de test sont écrits dans la 2.13 | 2.13, 4.13 |
| A9 | Dépôt public : aucun secret dans Git | Règle 6, 1.1, 2.13 |
| A10 | Stories à couper au début de leur lot, voir ci-dessous | 2.1, 2.13, 2.14, 4.1 |
| A11 | On reporte, on ne retire pas ; les 2.11 et 2.12 sont faites avant le 25 janvier | Si le temps manque |
| A12 | Espace verrouillé, la question et le titre d'une conversation personnelle sont masqués aussi | 4.9, 4.11 |
| A13 | INV-22 couvre toutes les clés secrètes ; un e-mail mal saisi oblige à créer un nouveau compte | PRD, EXPERIENCE.md |
| A14 | epics.md est modifié d'abord, puis plan-sprints.md | En-tête |

### Vos décisions du 2026-12-23

| Point | Décision | Où |
|---|---|---|
| N1 | Comptes d'essai en `essai-…@kerynovia.com`, supprimés par vous en fin de sprint | 1.1 |
| N2 | Chaque page et chaque action vérifie auprès de Supabase que la session existe encore | 1.2, 1.8 |
| N3 | Menu toujours visible à 1280 px | 1.3 |
| N4 | « Se déconnecter » ferme seulement l'appareil utilisé | 1.3 |
| N5 | Si la 2.11 est reportée, le filtre « Erreur » de la 4.3 l'est aussi | 4.3, jalon |
| N6 | Contrôle automatique d'accessibilité à chaque lot | Règles pour toutes les stories |
| N7 | Critères ajoutés pour « Afficher plus » et « Copier la réponse » | 2.2, 4.5a |
| N8 | Toutes les sources citées sont affichées, 8 au maximum | 4.5a |
| N9 | Critères précisés pour « À lire aussi » et le résumé | 4.6, 4.10 |

### Vos règles de formation du 2026-12-23

| Point | Décision | Où |
|---|---|---|
| F1 | Migrations écrites dans `supabase/migrations/` et lancées par vous dans le SQL Editor ; pas d'outil Supabase en ligne de commande | [Règles de ma formation](#règles-de-ma-formation), [ARCHITECTURE.md](ARCHITECTURE.md#changements-et-vérifications-de-la-base) |
| F2 | Aucun script ne se connecte avec un compte d'essai ; sécurité vérifiée par un script SQL qui annule tout | Règle 4, fiches 1.1 à 1.4 |
| F3 | IA à la séquence 9, mise en ligne à la séquence 12 : la 2.14 passe du sprint 5 au sprint 10 | Tableau des sprints, 2.14 |
| F4 | Le test d'une minute avec une autre personne ne bloque pas la 1.1 | 1.1 |
| F5 | Droits donnés explicitement à chaque rôle, droits inutiles retirés, contrôle par le script SQL | ARCHITECTURE.md, fiches 1.1 et 1.4 |
| F6 | Séquences 9 et 12 sans date imposée ; les dates sont des repères, la qualité passe avant | Calendrier, Si le temps manque |
| F7 | Les fiches 1.1 à 1.4 sont validées | [Suivi du sprint 1](suivi-sprint-1.md) |

### Vos décisions du 2026-12-26

| Point | Décision | Où |
|---|---|---|
| V1 | La story 1.9 est reportée | 1.9, Si le temps manque |
| V2 | NVDA une seule fois, à la fin de l'application | [Vérifications allégées](#vérifications-allégées), Calendrier, fin de l'epic 4 |
| V3 | Le temps passé par story n'est plus noté | Calendrier |
| V4 | Une liste de 8 essais au maximum à la fin de chaque lot ; l'IA vérifie le reste | Règle 1, Vérifications allégées |
| V5 | Une relecture indépendante par lot, seulement pour la sécurité ou les documents personnels | Vérifications allégées |
| V6 | Aucune fonction hors de la story : elle est proposée en une ligne | Vérifications allégées |
| V7 | Les scripts SQL de sécurité ne changent pas | Règle 4 |

### Vos décisions du 2026-12-28

Précisées et confirmées le 2026-12-29. Aucune story n'est supprimée.

| Point | Décision | Où |
|---|---|---|
| O1 | L'IA passe juste après le sprint 5, puis viennent le tableau de bord (3.1, 3.3, 3.4), la 4.11, la 2.14 et la 4.13 | Tableau des sprints, Calendrier |
| O2 | Les sprints sont renumérotés : 7, 8 et 9 deviennent 6, 7 et 8 ; le 6 devient 9. Les stories gardent leur numéro | Tableau des sprints |
| O3 | Le masquage des conversations personnelles sur l'accueil passe de la 4.9 à la 4.11 : l'accueil ne montre les conversations qu'à partir de la 4.11 | 4.9, 4.11 |
| O4 | Le jalon « sans IA » devient « IA coupée », joué après le tableau de bord | [Jalon](#jalon--tout-marche-avec-lia-coupée) |
| O5 | Offre gratuite de Gemini et données inventées pendant la construction ; 5 $ de crédit avant la mise en ligne, sans recharge automatique | Epic 4, 2.14, [ARCHITECTURE.md](ARCHITECTURE.md#coût-au-démarrage) |
| O6 | Cet ordre remplace celui des autres documents : PRD, EXPERIENCE.md, controle-preparation.md et tickets | En-tête |

**Les découpages prévus (A10).** Ils se font en écrivant les fiches, au début du lot, sans retirer aucun critère.

| Story | Quand | Coupe envisagée |
|---|---|---|
| 2.1 | Début d'E02 (sprint 3) | **Faite le 26 décembre :** 2.1a, ajouter un texte et lire sa page ; 2.1b, voir la liste |
| 2.13 | Début d'E02, pour le sprint 5 | **Faite le 29 décembre :** 2.13a, documents et jeux de test ; 2.13b, comptes et chargement |
| 2.14 | Début du sprint 10 | Application en ligne, puis e-mails et vérifications |
| 4.1 | Début d'E03 (sprint 6) | **Faite le 30 décembre :** 4.1a, préparer un nouveau document ; 4.1b, modification et erreurs |
| 4.5a | Début du sprint 7 | **Faite le 1er janvier :** la réponse et ses sources ; rien d'inventé et aucun ordre suivi |
| 2.8, 4.9 | Début de leur lot | À surveiller : coupées seulement si la fiche est trop longue |

### Vos décisions du 2026-12-29

| Point | Décision | Où |
|---|---|---|
| Q1 | Trois stories en option, après le tableau de bord : désactiver un compte, le supprimer, transmettre un dossier personnel. Notées seulement, rien n'est construit | 3.6, 3.7, 3.8 |
| Q2 | L'administrateur n'obtient jamais un dossier personnel. Il ne peut ni se désactiver, ni se supprimer lui-même | 3.6, 3.7, 3.8 |
| Q3 | Un dossier transmis quitte l'espace de celui qui le donne. Le destinataire est un collaborateur, qui a déjà son espace | 3.8 |
| Q4 | Les conversations d'un compte supprimé sont effacées avec lui. L'administrateur désactive, puis supprime, avec un bouton (RGPD) | 3.6, 3.7 |

### Vos décisions du 2026-12-30

| Point | Décision | Où |
|---|---|---|
| Documents déjà présents | Un bouton dans l'administration prépare les documents partagés. Chacun compte dans les 30 du jour | 4.3 |
| « À préparer » | Un document jamais préparé n'est plus en « Erreur » : « À préparer », sans rouge, sans nouveau statut dans la base | 4.3 |
| Seuil de ressemblance | Mesuré avec le vrai Gemini, par un script que vous lancez vous-même | 4.4 |
| Mots exacts | Ils complètent les résultats par le sens. L'administration reste par mots exacts | 4.4 |
| Questions pièges | Depuis la recherche par le sens, un document partagé peut apparaître. Un dossier personnel d'une autre personne, jamais | 4.4, 4.13 |
| Recherche de test n° 10 | « facturer un freelance », à la place de « des graphistes débordés et mal organisés » | 4.4 |

### Vos décisions du 2027-01-01

| Point | Décision | Où |
|---|---|---|
| Conversations | Écrites avec la session de la personne. La clé secrète compte seulement le coût | 4.5a |
| Questions | Chacune ouvre une nouvelle conversation et remplace la précédente à l'écran, jusqu'aux questions de suite | 4.5a, 4.8 |
| Les 30 du jour | Toute réponse compte, même l'aveu, et même coupée après un début de texte. Une panne sans aucun texte ne compte pas ; son coût réel reste dans le plafond | 4.5a, 4.7 |
| Google surchargé (503) | Dans l'application, avant le moindre texte : un seul nouvel essai automatique après 2 secondes, dans les 30 secondes prévues, avec le coût du second envoi réservé | 4.7 |
| Session expirée | La question en cours d'écriture n'est plus perdue après la reconnexion | 4.7 |
| `enregistrer_echange` | Même refus pour un document qui n'existe pas et pour le dossier personnel d'une autre personne. Aujourd'hui, les deux réponses diffèrent et pourraient révéler qu'un dossier existe, à qui connaît son numéro exact | 4.9 |
| Minute de Google pleine | « … Réessayez dans une minute. » La question est conservée et ne compte pas | 4.5a |
| Aveu et format | Le texte commence seulement après un verdict positif et des sources vérifiées | 4.5b |
| Contrôle des réponses | Un script que vous lancez vous-même, avec la consigne et le code de l'application | 4.5a |
| Connexion et inscription | Les textes qui parlent de l'assistant reviennent au lot suivant | 4.6, 4.7 |

### Mes retours après le premier lot du sprint 7

Notés le 2027-01-01, après les 8 essais. **Rien n'est construit.** Les critères seront écrits dans les fiches de chaque lot.

**Prochain lot (4.6 et 4.7)**

| Sujet | Ce qui est demandé |
|---|---|
| Nouvelle conversation | Un bouton « + Nouvelle conversation », bien visible, qui revient à la page vide avec les suggestions |
| Bandeau | « Interroge : Partagés uniquement » laisse croire que la conversation est partagée. Écrire « Cherche dans : documents partagés », et ajouter « Vos conversations sont visibles par vous seul ». EXPERIENCE.md et DESIGN.md changent en même temps |
| Constellation | Agrandir un peu les 4 points de la recherche, sans ralentir la réponse |
| Consigne cachée | L'assistant écrit « vous ne la suivez pas ». Il doit dire « l'assistant ne la suit pas » |
| Google surchargé (503) | Avant le moindre texte : un seul nouvel essai, sans dépasser les 30 secondes. Détail dans les [décisions du 2027-01-01](#vos-décisions-du-2027-01-01) |
| Clé secrète Supabase refusée | Le terminal disait seulement « sans code ». Écrire le statut, par exemple « statut 401, clé refusée », sans jamais afficher la clé |

**Sprint 8**

| Sujet | Ce qui est demandé |
|---|---|
| Supprimer une conversation | Supprimer une de ses propres conversations, avec confirmation |
| Plusieurs questions en une fois | Répondre à chacune, dans l'ordre, et dire pour laquelle rien n'a été trouvé |
| Épingler *(en option)* | Garder une conversation en haut de l'historique |

### Hypothèses validées le 2026-12-22

| # | Décision | Où |
|---|---|---|
| A1 | La version en ligne est mise à jour à la fin de chaque sprint | Dès 2.14 |
| A2 | Les statuts et les textes qui parlent de l'IA restent cachés avant l'epic 4 | Epic 2 |
| A3 | Quatre catégories de départ : Procédures, Facturation, Ressources humaines, Comptes rendus | 2.1 |
| A4 | Avant l'assistant, les questions pièges sont jouées comme des recherches | Epic 2 |
| A5 | Une nouvelle visite commence après 30 minutes sans activité | 3.2 |
| A6 | « Ouvrir un document » est la deuxième étape des premiers pas, jusqu'à l'arrivée de l'IA | 3.3 |
| A7 | Un ancien document se prépare avec « Réessayer », sans nouveau statut (complétée le 2026-12-30) | 4.3 |
| A8 | Les documents de démonstration de plus de 300 mots reçoivent un résumé | 4.10 |

### Question ouverte

| # | Question | Quand la trancher |
|---|---|---|
| A9 | Que faire si le nouveau code est identique à celui d'un espace archivé ? Le refuser révélerait l'ancien code. | Seulement si la story 1.9 est construite |

## Documents alignés

Alignés le 2026-12-22, avec l'accord du porteur de projet.

| Document | Ce qui a changé |
|---|---|
| [PRD v1.11](../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md), avec ses versions HTML et PDF | Ordre des lots, résumé déplacé en E04, recherche par mots exacts en E02, tableau de bord en deux temps, calendrier, archive en lecture seule |
| [ARCHITECTURE.md v1.3](ARCHITECTURE.md) | Même ordre, préparation des documents déjà présents, réponse construite en deux temps |
| [EXPERIENCE.md](EXPERIENCE.md) | Nouvelle partie [Avant l'arrivée de l'IA](EXPERIENCE.md#avant-larrivée-de-lia), options, test NVDA par sprint |
| [DESIGN.md](DESIGN.md) | Les 3 étapes des premiers pas suivent EXPERIENCE.md |
| [Tickets](../_bmad-output/initiative-nexamind-ai/tickets/tickets.toml) | Ordre et dépendances des lots ; story 9 en lecture seule, question du code identique ouverte |

Alignés de nouveau le 2026-12-22, après le [contrôle de préparation](controle-preparation.md) : PRD v1.12 (avec HTML et PDF), ARCHITECTURE.md v1.4, EXPERIENCE.md, DESIGN.md, plan-sprints.md et tickets du lot E01.

Alignés le 2026-12-23, après le troisième contrôle : ARCHITECTURE.md v1.5, EXPERIENCE.md, plan-sprints.md et tickets du lot E01. Le PRD ne change pas.

Alignés de nouveau le 2026-12-23, sur les [règles de la formation](#règles-de-ma-formation) : PRD v1.13 (avec HTML et PDF), ARCHITECTURE.md v1.6, plan-sprints.md, suivi-sprint-1.md, controle-preparation.md, journal-vibe-coding.md et tickets.

Alignés le 2026-12-26, sur les [vérifications allégées](#vérifications-allégées) : plan-sprints.md et suivi-sprint-2.md. **Ces règles remplacent ce que disent encore les autres documents** (EXPERIENCE.md, suivi-sprint-1.md et ticket du lot E01).

Alignés le 2026-12-29, sur le [nouvel ordre des sprints](#vos-décisions-du-2026-12-28) : plan-sprints.md et ARCHITECTURE.md v1.8. Les autres documents ne sont pas modifiés : **pour l'ordre des sprints et leurs numéros, epics.md les remplace**.

Les fiches détaillées des stories d'E02 à E05 seront créées au début de chaque lot.
