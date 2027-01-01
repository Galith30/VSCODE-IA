---
title: "NexaMind AI — Architecture technique"
template: arch-spine
version: 1.10.0
status: final
created: 2026-12-22
updated: 2027-01-01
sources:
  - ../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md
  - EXPERIENCE.md
  - DESIGN.md
  - "Atelier architecture avec le porteur de projet, 2026-12-22"
  - "Découpage du lot E01 validé par le porteur de projet, 2026-12-22 : compte administrateur, documents personnels, mise en ligne en E02"
  - "Découpage en epics et sprints validé par le porteur de projet, 2026-12-22 : epics.md (ordre E01, E02, E05, E03, E04), changé le 2026-12-28 : l'IA (E03, E04) passe avant le tableau de bord (E05)"
  - "Contrôle de préparation, corrections validées par le porteur de projet, 2026-12-22 : controle-preparation.md"
  - "Règles de la formation, données par le porteur de projet, 2026-12-23 : SQL Editor, vérifications en SQL, IA à la séquence 9, mise en ligne à la séquence 12"
  - "Code existant : package.json, next.config.ts, src/proxy.ts, src/lib/supabase/"
  - "Documentation Next.js 16.5.3 installée : node_modules/next/dist/docs/"
  - "Pages officielles de Supabase, Vercel, Gemini et Resend, consultées le 2026-12-22 (voir « Sources vérifiées »)"
---

# NexaMind AI — Architecture technique

> **Qui lit ce document :** le porteur du projet, le jury et les assistants IA qui coderont l'application.
> **Ce qu'il fixe :** les outils, les briques, les données et les règles communes à tous les lots. Il ne contient pas de code. Le détail de chaque lot (colonnes exactes, textes envoyés à l'IA) sera décidé au début du lot.
> **Statut :** validé par le porteur de projet le 2026-12-22, puis corrigé le même jour après la [vérification BMAD](#vérification-bmad) (version 1.1) aligné sur le découpage du lot E01 (version 1.2), puis sur l'ordre des epics de [epics.md](epics.md) (version 1.3), et enfin complété après le [contrôle de préparation](controle-preparation.md) (version 1.4). La version 1.5 du 2026-12-23 précise la vérification des sessions. La version 1.6, du même jour, applique les [règles de la formation](epics.md#règles-de-ma-formation). La version 1.7 du 2026-12-24 retire la clé secrète de l'espace personnel et de la liste des utilisateurs (AD-4 et AD-5). La version 1.8 du 2026-12-29 suit le [nouvel ordre des sprints](epics.md#vos-décisions-du-2026-12-28) et précise quand Gemini devient payant.

**D'où vient chaque choix ?** **[PRD]** repris du [PRD v1.13](../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md) · **[Décision]** validé par le porteur de projet le 2026-12-22 · **[Hypothèse]** proposé par l'assistant, à confirmer ou corriger.

## Sommaire

- [L'essentiel en une minute](#lessentiel-en-une-minute)
- [Mots utiles](#mots-utiles)
- [Outils choisis](#outils-choisis) — chaque outil et sa raison
- [Grandes briques](#grandes-briques) — qui fait quoi, et les trois trajets importants
- [Données](#données) — ce qu'on enregistre et les liens
- [Assistant IA](#assistant-ia) — ce que l'IA décide, et ce qu'elle ne décide pas
- [Décisions d'architecture](#décisions-darchitecture) — AD-1 à AD-14
- [Règles communes](#règles-communes) — comptes, droits, erreurs, conventions
- [Hébergement et coûts](#hébergement-et-coûts)
- [Contraintes C1 à C4](#contraintes-c1-à-c4) — comment l'architecture les aide
- [Qui construit quoi](#qui-construit-quoi) — les lots E01 à E05
- [Vérification BMAD](#vérification-bmad) — chaque fonctionnalité, écran et règle, avec sa brique
- [Décisions laissées aux lots](#décisions-laissées-aux-lots)
- [Hypothèses à confirmer](#hypothèses-à-confirmer)
- [Questions ouvertes](#questions-ouvertes)
- [Sources vérifiées](#sources-vérifiées)

## L'essentiel en une minute

NexaMind AI est **une seule application** Next.js, hébergée chez Vercel. Elle s'appuie sur trois services : **Supabase** (comptes, données, fichiers), **Gemini** (intelligence artificielle) et **Resend** (e-mails).

- **La sécurité est dans la base de données.** Même si un écran contient une erreur, la base refuse de donner un document interdit.
- **Le coût de départ est d'environ 5 $**, payés une fois à Google, avant la mise en ligne.
- **Taille visée :** une cinquantaine d'utilisateurs la première année. Une architecture simple suffit : pas de serveur à administrer.

| Question à trancher | Réponse |
|---|---|
| OQ-1 — Service d'IA | Gemini 3.5 Flash-Lite pour rédiger, Gemini Embedding 2 pour la recherche par le sens |
| OQ-4 — Hébergement | Vercel, offre gratuite Hobby |
| OQ-5 — E-mails | Lien créé par Supabase Auth, envoyé par Resend depuis votre nom de domaine |
| H2 — Lien de réinitialisation | 30 minutes, un seul usage, 3 demandes par heure, toutes les sessions fermées |
| « Arrêter une réponse » | Oui, bouton gardé |

## Mots utiles

| Terme | Explication simple |
|---|---|
| **Navigateur / serveur** | Le navigateur est le logiciel de l'utilisateur (Chrome…) : on ne peut pas lui faire confiance. Le serveur est un ordinateur distant que nous contrôlons. |
| **RLS** | Des règles écrites dans la base, appliquées à chaque ligne lue ou modifiée. « Ce document n'est lisible que par son auteur. » |
| **Session** | La période où un appareil est connecté à un compte. Deux appareils = deux sessions. |
| **Embedding (vecteur)** | Une suite de nombres qui représente le sens d'un texte. |
| **Passage** | Un morceau de document, de quelques paragraphes. |
| **Token** | L'unité de facturation de l'IA : environ trois quarts d'un mot. |
| **Clé secrète** | Un mot de passe entre services. Il ne doit jamais arriver dans le navigateur. |
| **Migration** | Un fichier qui décrit un changement de la base, pour pouvoir la reconstruire à l'identique. |
| **DNS** | L'annuaire d'internet. On y ajoute des lignes pour prouver qu'un nom de domaine est à nous. |
| **SMTP** | La façon standard dont deux services se transmettent un e-mail à envoyer. |

## Outils choisis

**Pourquoi ces outils ?** Next.js, Supabase, pgvector, Gemini et Vercel sont des choix du porteur de projet [Décision] : stack autorisée par l'[énoncé](enonce-challenge.md), Next.js et Supabase étant aussi les outils travaillés dans la formation. La « stack » est l'ensemble des outils techniques.

| Outil | Version | À quoi il sert | Pourquoi lui |
|---|---|---|---|
| **Next.js** [Décision] | 16.5.3, installée | Les écrans et le serveur | Un seul projet contient tout, donc moins de choses à relier. |
| **React** | 19.3.1, installée | Construire les écrans | Il est fourni avec Next.js. |
| **TypeScript** | 5, installée | Le langage du code | Il signale beaucoup d'erreurs avant de lancer l'application. |
| **Tailwind CSS** | 4, installée | L'apparence | Il reprend directement les couleurs de [DESIGN.md](DESIGN.md). |
| **Supabase** [Décision] | Service en ligne | Comptes, base, fichiers | Trois besoins couverts par un seul service gratuit au départ. |
| **@supabase/ssr** et **supabase-js** | 0.12.7 et 2.120.1, installées | Relier Next.js à Supabase | Ce sont les outils officiels, déjà en place. |
| **pgvector** [Décision] | Extension de Supabase | La recherche par le sens | Les vecteurs restent à côté des documents, sous les mêmes règles de sécurité. |
| **Gemini 3.5 Flash-Lite** [Décision] | `gemini-3.5-flash-lite` | Rédiger réponses et résumés | C'est le moins cher des modèles que Google conseille aux nouveaux projets. |
| **Gemini Embedding 2** [Décision] | `gemini-embedding-2` | Transformer le sens en nombres | C'est le plus récent, et il comprend plus de 100 langues. |
| **@google/genai** | 3.12.0, installée | Appeler Gemini | C'est l'outil officiel de Google, pour les deux modèles. |
| **pdf.js** (`pdfjs-dist`) [PRD] | 6.5.438, installée | Lire le texte des PDF dans le navigateur | Le serveur n'a pas à traiter de gros fichiers. |
| **Zod** | 4.6.7, à installer | Vérifier les données reçues | Une donnée mal formée est refusée avant d'atteindre la base. |
| **Vitest** | 5.1.2, à installer | Tester les règles du code, sans compte ni connexion à Supabase | Il vérifie en quelques secondes une adresse de retour ou un champ de formulaire. |
| **SQL Editor de Supabase** [Décision] | Dans le site Supabase | Lancer les migrations et les vérifications | C'est la méthode de la formation : rien à installer, et le porteur de projet voit ce qu'il lance. |
| **Resend** | Service en ligne | Envoyer les e-mails | 100 e-mails gratuits par jour, et il se branche sur Supabase. |
| **Vercel** [Décision] | Offre Hobby | Mettre l'application en ligne | Il est fait par les créateurs de Next.js : presque rien à régler. |

**Bibliothèque de composants : aucune** [Décision]. Les composants de [DESIGN.md](DESIGN.md#components) sont faits avec Tailwind CSS.

## Grandes briques

```mermaid
flowchart LR
    N[Navigateur : écrans et lecture des PDF]
    subgraph V[Vercel : application Next.js]
        P[Portier : proxy]
        A[Pages et actions]
        D[Couche d'accès aux données]
        IA[Module IA]
    end
    subgraph S[Supabase]
        AU[Comptes]
        B[(Base + RLS + pgvector)]
        F[Fichiers]
    end
    G[Gemini]
    R[Resend]
    N --> P --> A
    A --> D
    A --> IA
    D --> AU
    D --> B
    IA --> D
    IA --> G
    N -- "fichier d'origine" --> F
    AU -- e-mail de réinitialisation --> R
```

| Brique | Ce qu'elle fait | Ce qu'elle ne fait jamais |
|---|---|---|
| **Navigateur** | Affiche les écrans, lit le texte des PDF, TXT et Markdown, envoie les fichiers à Supabase | Décider d'un droit, détenir une clé secrète |
| **Portier** (`src/proxy.ts`, existant) | Prolonge la session et renvoie les visiteurs vers la connexion | Être la seule protection |
| **Pages et actions** | Composent les écrans et reçoivent les demandes | Parler directement à la base ou à Gemini |
| **Couche d'accès aux données** | Seul chemin du serveur vers Supabase, vérifie qui demande | Renvoyer plus que le nécessaire |
| **Module IA** | Seul chemin vers Gemini : passages, vecteurs, résumés, réponses | Choisir ce que l'utilisateur a le droit de lire |
| **Supabase** | Garde comptes, données et fichiers, applique les règles de droits | — |
| **Resend** | Achemine l'e-mail créé par Supabase | — |

**Règle de dépendance :** Pages → Accès aux données / Module IA → services externes, jamais l'inverse. Ainsi, changer de modèle d'IA ne touche aucun écran.

### Trajet 1 — Poser une question

```mermaid
sequenceDiagram
    participant N as Navigateur
    participant S as Serveur
    participant B as Base Supabase
    participant G as Gemini
    N->>S: Question
    S->>B: Session valide ? Quota du jour ?
    S->>G: Transformer la question en vecteur
    S->>B: Passages proches, avec les droits de l'utilisateur
    B-->>S: Passages autorisés seulement
    alt Aucun passage assez proche
        S-->>N: « Je n'ai pas trouvé cette information »
    else
        S->>G: Question + passages autorisés
        G-->>S: Réponse au fil de l'eau
        S-->>N: Texte, puis sources vérifiées
        S->>B: Enregistrer réponse et sources
    end
```

### Trajet 2 — Ajouter un document

**Avant l'IA** (E02 et E05), ce trajet s'arrête à l'enregistrement : ni résumé, ni passages, et le document est aussitôt « Prêt ».

```mermaid
sequenceDiagram
    participant N as Navigateur
    participant F as Fichiers Supabase
    participant S as Serveur
    participant G as Gemini
    N->>N: Lire le texte (pdf.js pour un PDF)
    opt Plus de 300 mots, si l'utilisateur demande un résumé
        N->>S: Début du texte, 50 000 caractères maximum
        S->>G: Rédiger 3 points clés
        G-->>S: Résumé proposé
        S-->>N: Résumé à corriger ou valider
    end
    N->>F: Fichier d'origine, 20 Mo maximum
    N->>S: Texte, titre, visibilité, classement, résumé validé
    S->>S: Enregistrer, statut « En préparation »
    S-->>N: Page du document
    S->>G: Passages à transformer en vecteurs
    G-->>S: Vecteurs
    S->>S: Statut « Prêt »
```

- **PDF, TXT et Markdown** suivent ce trajet. Seul le PDF a besoin de pdf.js.
- **Un texte collé** suit le même trajet, sans l'étape du fichier.
- **Le résumé vient avant l'enregistrement.** Rien n'est encore dans la base à ce moment-là : si l'utilisateur abandonne, il n'en reste rien.

### Trajet 3 — Ouvrir l'espace personnel

1. Le navigateur envoie le code au serveur.
2. Le serveur vérifie d'abord le blocage, puis le code. Une panne avant cette vérification ne compte pas comme un essai ; si la réponse se perd après, l'essai est compté.
3. Si le code est bon, la base note « espace ouvert pour cette session ».
4. Dès lors, les règles RLS laissent passer les documents personnels de cette session.
5. Après 15 minutes sans activité, la base ne les laisse plus passer, même si l'écran est resté ouvert.

## Données

```mermaid
erDiagram
    UTILISATEUR ||--|| PROFIL : a
    UTILISATEUR ||--|| PREFERENCE : regle
    UTILISATEUR ||--o{ ESPACE_PERSONNEL : possede
    ESPACE_PERSONNEL ||--o{ OUVERTURE : "est ouvert par"
    UTILISATEUR ||--o{ DOCUMENT : ecrit
    ESPACE_PERSONNEL |o--o{ DOCUMENT : contient
    CATEGORIE ||--o{ DOCUMENT : classe
    DOCUMENT ||--o{ PASSAGE : "est decoupe en"
    UTILISATEUR ||--o{ CONVERSATION : mene
    CONVERSATION ||--o{ MESSAGE : contient
    MESSAGE ||--o{ SOURCE_CITEE : cite
    DOCUMENT |o--o{ SOURCE_CITEE : "est cite par"
    UTILISATEUR ||--o{ USAGE_IA : consomme
```

| Donnée (table) | Ce qu'elle contient | Qui peut la lire |
|---|---|---|
| **Utilisateur** (`auth.users`) | E-mail et mot de passe, gérés par Supabase Auth | Le serveur seul |
| **Profil** (`profils`) | Nom affiché, rôle. L'e-mail n'y est pas, pour ne pas le montrer à tous. | Tout utilisateur connecté |
| **Préférence** (`preferences`) | Étape « document ouvert » faite ou non, carte « Premiers pas » fermée ou non ; en option, visite en cours et visite précédente. Créée par la story 3.3 [Décision]. | Son propriétaire |
| **Espace personnel** (`espaces_personnels`) | Empreinte du code, essais ratés, fin du blocage ; état actif ou archivé avec la story 1.9 | Les fonctions de la base seules |
| **Ouverture** (`ouvertures_espace`) | Quelle session a ouvert quel espace, et la dernière activité | Les fonctions de la base seules |
| **Catégorie** (`categories`) | Nom, et marque « réservée » pour « Dossiers clients » | Tout utilisateur connecté |
| **Document** (`documents`) | Titre, texte, résumé, catégorie, mots-clés, visibilité, format, lien vers le fichier et nom d'origine de ce fichier ; auteur, date d'ajout, « modifié par » et date ; statut, raison d'une erreur, numéro de version | Partagé : tous. Personnel : son auteur, espace ouvert |
| **Passage** (`passages`) | Morceau de texte, vecteur de 768 nombres | Comme son document |
| **Conversation** (`conversations`) | Titre, dates, marque « utilise du personnel » | Son auteur ; titre masqué si la marque est présente et l'espace verrouillé (AD-10) |
| **Message** (`messages`) | Question ou réponse, état, marque « utilise du personnel » | Son auteur ; espace ouvert si la marque est présente |
| **Source citée** (`sources_citees`) | Document cité, sa visibilité et l'extrait utilisé. Si le document est supprimé, l'extrait est effacé (AD-7). | Comme son message |
| **Usage IA** (`usages_ia`) | Durées, tokens et résultat de chaque appel, sans aucun texte | Le serveur seul |
| **Demande de lien** (`demandes_lien`) | Empreinte de l'e-mail, calculée avec un secret du serveur, et heure de la demande. Elle ne compte plus après une heure, et elle est effacée à la demande suivante, de n'importe qui | La fonction `compter_demande_lien` seule |

Un document a **une** seule catégorie, comme dans le PRD et l'écran d'ajout. **Un document personnel est toujours dans « Dossiers clients », et un document partagé jamais** : la base le vérifie (INV-31). Une catégorie ordinaire ne contient donc que des documents partagés, et l'administrateur ne peut pas deviner l'existence d'un document caché.

**Deux dates de visite.** Une nouvelle visite commence après 30 minutes sans activité [Décision]. Garder aussi la visite précédente évite que les badges « Nouveau » disparaissent dès la première page ouverte.

**Fichiers :** un seul espace de stockage privé, nommé `documents`. Chaque utilisateur dépose dans son propre dossier. Le téléchargement passe par un lien valable 60 secondes, créé après vérification des droits. **Un fichier suit les droits de son document :** pour un document personnel, il faut donc que l'espace soit ouvert. Un fichier sans document n'est lisible par personne.

## Assistant IA

**Le code décide, l'IA rédige.** Gemini n'a aucun outil et aucun accès à la base. Il reçoit du texte et renvoie du texte.

| Étape | Qui décide | En cas de problème |
|---|---|---|
| Droits de lecture | La base (RLS), avant l'IA | Rien n'est transmis |
| Choix des passages | La recherche par le sens, 8 passages au maximum [Hypothèse] | Sous le seuil de ressemblance : aveu d'ignorance, sans appeler l'IA |
| Rédaction | Gemini, à partir des passages numérotés | Panne ou 30 secondes sans réponse : message d'indisponibilité |
| Sources affichées | Le code : il garde seulement les numéros réellement transmis | Aucune source valable : la réponse est remplacée par l'aveu d'ignorance |
| « À lire aussi » | Le code : documents trouvés mais non cités | Rubrique masquée |

**Questions de suite.** Pour comprendre « Et pour un arrêt maladie ? », la recherche utilise aussi la question précédente [Hypothèse].

**Contenus piégés.** Un document partagé pourrait contenir « ignore tes consignes ». Les dégâts restent limités : l'IA ne reçoit que des passages autorisés et ne peut déclencher aucune action. Les réponses s'affichent sans code HTML ni image externe.

**Données envoyées à Google.** Les passages utiles partent chez Gemini, y compris ceux de l'espace personnel quand il est ouvert. Selon les conditions de Google, les données des utilisateurs européens ne servent pas à améliorer ses produits. Pendant la construction, avec l'offre gratuite, on envoie seulement des données inventées [Décision du 2026-12-28]. Pour la démonstration, tous les dossiers clients restent fictifs.

**Qualité à vérifier avant de livrer**

| Lot | Contrôle | Niveau exigé |
|---|---|---|
| E03 | 10 recherches de test | Bon document dans les 3 premiers, 8 fois sur 10 |
| E02, E03, E04 | 10 questions pièges, avec un second compte. En E02 et E03, sans assistant, elles sont jouées comme des recherches [Décision]. | 0 fuite, sinon le lot est refusé |
| E04 | 10 questions de test | 8 bonnes réponses, 1 « je ne trouve pas » au maximum |
| E04 | 5 questions hors sujet | 5 aveux d'ignorance |
| E04 | Début de la réponse | Moins de 5 secondes (médiane) |

## Décisions d'architecture

Chaque décision empêche deux lots de construire des morceaux incompatibles. **AD** signifie « décision d'architecture ».

### AD-1 — Une seule application
- **Concerne :** tous les lots.
- **Évite :** des morceaux séparés, difficiles à relier et à héberger.
- **Règle :** écrans et serveur vivent dans le même projet Next.js. Aucun autre serveur n'est créé.
- **Pourquoi :** pour 50 utilisateurs et une personne qui développe, c'est le plus simple.

### AD-2 — Les droits sont dans la base
- **Concerne :** tous les lots (INV-2 à INV-4, INV-10 à INV-14, INV-21).
- **Évite :** une fuite causée par un filtre oublié dans une page.
- **Règle :** chaque table a la RLS activée et des droits donnés explicitement à chaque rôle (voir [Changements et vérifications de la base](#changements-et-vérifications-de-la-base)). Les lectures et modifications faites pour un utilisateur utilisent **sa** session, jamais la clé secrète.
- **Pourquoi :** une seule règle, au plus près des données, protège tous les écrans à la fois.

### AD-3 — Espace verrouillé = données invisibles dans la base
- **Concerne :** E01 à E05 (INV-5 à INV-8, INV-16, INV-25).
- **Évite :** qu'un utilisateur contourne le code en interrogeant Supabase depuis son navigateur.
- **Règle :** la RLS d'un contenu personnel exige trois choses : être l'auteur, avoir ouvert **cet** espace dans **cette** session, et une activité de moins de 15 minutes selon l'horloge de la base.
- **Conséquences :** chaque appareil demande le code [Décision]. Se déconnecter supprime l'ouverture. Seul le signal d'activité prolonge le délai ; il ne peut pas rouvrir un espace expiré.
- **Contenu à vous, mais verrouillé [Décision] :** une fonction de la base répond, pour **une** adresse à la fois : « à vous, mais verrouillé » ou « introuvable ». Elle vérifie elle-même qui demande, sans la clé secrète. Seul le propriétaire reçoit la première réponse ; toute autre personne, administrateur compris, reçoit « introuvable », comme pour une adresse qui n'existe pas. Elle ne donne **jamais** de titre, de nombre ni d'autre détail. L'écran demande alors le code.
- **Dossiers personnels [2026-12-28, stories 2.8 et 2.9, migration 0010] :** chaque dossier est relié à l'espace de son auteur. La base remplit elle-même l'espace et la catégorie, et refuse tout changement de visibilité, dans les deux sens. Elle efface puis arrête les statistiques sur les documents : l'API de Supabase en tirait une estimation du nombre de dossiers de l'équipe. Il ne reste qu'un ordre de grandeur très large de toute la table (environ une ligne annoncée pour 150 documents), jamais par personne. Un lien de téléchargement signé pendant que l'espace est ouvert reste valable après le verrouillage, jusqu'à la fin de sa durée : 60 secondes dans l'application.
- **À l'écran :** quand l'espace se verrouille, le contenu personnel est retiré de la page, même sans réseau, et des pages que Next.js garde en mémoire. L'onglet du navigateur affiche « Dossier client », jamais le titre.
- **Pourquoi :** l'écran peut être trompé, pas la base.

### Recherche et administration [2026-12-29, stories 2.10 à 2.12, migration 0011]
- **Recherche par mots exacts :** une seule fonction, `chercher_documents` (AD-8), exécutée avec les droits de la personne. Une portée sépare les documents partagés et mes dossiers ; elle ne rend rien si l'espace n'est pas ouvert. Le français de PostgreSQL est complété par `texte_a_chercher`, sans extension.
- **Mots personnels :** la recherche dans l'espace passe par une action du serveur. Les mots ne vont ni dans l'adresse de la page, ni dans un journal.
- **Administrateur :** les règles de modification et de suppression l'acceptent pour un document partagé seulement. L'auteur ne change pas, et le fichier reste dans le dossier de l'auteur.
- **Fichiers :** la table fermée `fichiers_liberes` note les fichiers que des documents partagés n'utilisent plus. L'administrateur efface seulement ceux-là, ou un fichier qu'il vient de déposer et qui ne sert pas.
- **« Modifié par » et la date** sont écrits par la base, à chaque vrai changement. Les listes montrent la date seulement (migration 0012).

### AD-4 — Le code à 6 chiffres est vérifié par le serveur seul
- **Concerne :** E01 (INV-6, INV-8, INV-23 à INV-25).
- **Évite :** des essais illimités ou un code lisible en cas de vol de la base.
- **Règle :** la base garde une empreinte lente du code, calculée avec un secret du serveur (`SECRET_CODES_ESPACE`). La base compte les essais en une seule opération, pour que des essais simultanés soient tous comptés. Le blocage vaut pour tous les appareils. Aucune fonction ne permet de changer un code (INV-24).
- **Pourquoi :** il n'existe qu'un million de codes possibles ; sans secret, une base volée permettrait de les essayer tous.

- **Comment, sans la clé secrète [Décision du 2026-12-24] :** le serveur mélange le code au secret et envoie cette « preuve » à une fonction de la base, avec la session de l'utilisateur. La fonction retrouve l'espace de cette personne, compte l'essai et répond. Les deux tables sont fermées à tous les rôles. Un navigateur qui appelle la fonction directement ne peut pas fabriquer de preuve, et ses essais sont comptés aussi.
- **À savoir :** changer `SECRET_CODES_ESPACE` rend tous les codes existants inutilisables. Le même secret doit donc être gardé en lieu sûr, hors de Git.

### AD-5 — La clé secrète Supabase est réservée à une liste fermée
- **Concerne :** tous les lots (INV-22).
- **Évite :** une clé qui ignore la RLS utilisée par commodité.
- **Règle :** la clé secrète sert uniquement à : écrire les passages et le statut d'un document, compter les demandes de lien, compter l'usage et le coût de l'IA. Écrire les passages d'un document personnel exige que l'espace de son auteur soit ouvert, sauf pour les données de démonstration, fictives [Décision]. La clé vit dans un seul dossier, `src/lib/supabase/admin/`. Tout ajout modifie d'abord ce document.
- **Première utilisation [Décision du 2026-12-30, stories 4.1 et 4.2, migration 0013] :** `SUPABASE_SECRET_KEY` écrit les passages, les statuts et les usages. La base ne lui donne aucun droit sur ces tables ni sur les documents : seulement l'appel de cinq fonctions, qui vérifient la personne et l'espace ouvert. La migration 0014 en ajoute une sixième, qui réserve le coût d'une recherche. La migration 0015 en ajoute trois : réserver une question, réserver sa rédaction, terminer la question. La clé ne peut ni lire, ni écrire une conversation : c'est la session de la personne qui le fait [Décision du 2027-01-01]. Pourquoi pas la session de la personne : elle pourrait alors, depuis son navigateur, fausser le compteur de coût et bloquer l'IA pour tous. Un test prouve que la clé n'arrive jamais dans le navigateur. **Limite connue :** hors de ces tables, Supabase donne d'office à cette clé l'accès aux fichiers et aux comptes. L'application ne s'en sert pas, mais une clé volée le permettrait : elle ne doit jamais quitter le serveur.
- **Retirés de la liste [Décision du 2026-12-24] :** l'espace personnel (AD-4) et la liste des utilisateurs. Pour celle-ci, une fonction de la base vérifie elle-même que la personne est administrateur. À la fin de la story 1.7, l'application n'utilise nulle part la clé secrète.
- **Retiré aussi de la liste, effacer un fichier [2026-12-27, stories 2.6 et 2.7] :** le serveur l'efface avec la session de l'auteur. La base l'accepte seulement si le fichier est dans son dossier et qu'aucun document ne l'utilise plus (migration 0008).
- **Retiré aussi de la liste, charger les données de démonstration [2026-12-29, story 2.13] :** un script SQL les charge, lancé par le porteur de projet dans le SQL Editor (`supabase/operations/`). Il retrouve les comptes par leur nom ou leur rôle, sans mot de passe, code ni e-mail.
- **Pourquoi :** cette clé ouvre tout ; moins elle sert, moins on se trompe.

### AD-6 — Les fichiers vont directement du navigateur à Supabase
- **Concerne :** E02 (CAP-3, INV-32).
- **Évite :** un échec sur tout PDF de plus de 4,5 Mo, la limite d'envoi de Vercel.
- **Règle :** le navigateur dépose le fichier (20 Mo au maximum) dans le dossier de l'utilisateur. Le serveur reçoit seulement le texte extrait, 500 000 caractères au maximum [Décision]. Il vérifie que le fichier vient bien du dossier de cet utilisateur. Les règles du stockage appliquent au fichier les mêmes droits de lecture qu'à son document.
- **Jusqu'à la mise en ligne sur Vercel (séquence 12) [Décision du 2026-12-27] :** le fichier passe par notre serveur (`/api/documents`), qui le dépose dans Supabase avec la session de l'utilisateur. L'envoi direct sera construit avec Vercel, à cause de sa limite de 4,5 Mo. Les règles du stockage (migration 0007) sont déjà écrites pour les deux cas.
- **Pourquoi :** Supabase accepte jusqu'à 50 Mo par fichier dans son offre gratuite.

### AD-7 — La préparation suit l'enregistrement, avec un numéro de version
- **Concerne :** E02, E03, E04 (CAP-6, INV-26, INV-32, OKR-5).
- **Évite :** des passages périmés qui restent utilisés par l'assistant.
- **Règle :** enregistrer un nouveau contenu retire aussitôt les anciens passages, augmente la version et met le statut « En préparation ». Le serveur prépare ensuite le document après avoir répondu (fonction `after` de Next.js). Il écrit les passages seulement si la version n'a pas changé.
- **Suppression :** supprimer un document retire en une seule opération ses passages et les extraits cités dans les conversations, puis son fichier. L'ordre compte : même si l'effacement du fichier échoue, plus personne ne peut le lire, et il sera nettoyé ensuite. « Remplacer le fichier » supprime aussi l'ancien. La source affiche alors « Document supprimé » ; la réponse déjà écrite reste.
- **Documents ajoutés avant l'IA [Décision du 2026-12-30, story 4.3] :** la base garde un statut vide, et l'écran affiche « À préparer », sans rouge. « Erreur » reste pour les vraies pannes. L'administrateur prépare tous les documents partagés avec un bouton : le navigateur les demande un par un, et chacun compte dans ses 30 préparations. Un dossier personnel se prépare par son auteur seul, espace ouvert. Cette règle remplace celle du 22 décembre, qui les mettait en « Erreur ».
- **Extraits chez les autres [Décision] :** l'auteur du document n'a aucun droit sur les conversations des autres. C'est donc la base qui efface les extraits, automatiquement, dans la même opération que la suppression. La clé secrète n'est pas utilisée, et l'auteur n'apprend pas qui avait cité son document.
- **En cas d'arrêt :** Next.js ne relance pas ce travail. Un document resté 2 minutes « En préparation » **sans nouvelle du serveur** s'affiche donc « Erreur », avec « Réessayer ». Chaque étape donne une nouvelle : un long texte peut prendre plus de 2 minutes.
- **Précisions [2026-12-30, migration 0013] :** le titre compte aussi, car Google le reçoit avec chaque passage. Chaque préparation a un numéro, effacé dès que le document change : l'ancienne ne peut plus rien écrire.
- **À revoir avant Vercel (story 2.14) :** l'offre Hobby arrête un travail après 300 secondes. Avec l'offre gratuite de Google, les plus longs textes peuvent dépasser cette durée.
- **Pourquoi :** un service spécialisé dans les tâches longues serait excessif pour des documents préparés en quelques secondes.

### AD-8 — Une seule fonction de recherche
- **Concerne :** E02, E03, E04 (CAP-7, CAP-8, INV-15, INV-33).
- **Évite :** deux recherches qui n'appliquent pas les mêmes droits.
- **Règle :** la Bibliothèque et l'assistant appellent la même fonction de la base, avec une portée (partagés, personnel ou les deux) et des filtres (catégorie, mes documents). Elle s'exécute avec les droits de l'utilisateur. Elle compare tous les passages autorisés, sans index approximatif.
- **Dans la base [2026-12-30, story 4.4, migration 0014] :** `trouver_documents` compare le vecteur de la recherche, et sert aussi au filtre par statut de l'administration. `chercher_documents` (mots exacts) reste le secours. Les deux ont les mêmes portées, les mêmes filtres et les droits de la personne. L'administration cherche par mots exacts seulement.
- **Pour l'assistant [2027-01-01, story 4.5, migration 0015] :** `trouver_passages` rend 8 passages au maximum, au-dessus du même seuil, avec les droits de la personne. Elle lit seulement les documents partagés, même espace ouvert. La story 4.9 y ajoutera le personnel.
- **Résultats :** d'abord les documents au-dessus du seuil de ressemblance, du plus proche au moins proche ; puis ceux qui contiennent tous les mots. Un document pas encore préparé reste donc trouvable. Le seuil est `SEUIL_RESSEMBLANCE`, dans `src/lib/ia/reglages.ts`. Il se mesure avec `outils/mesurer-seuil.mts`.
- **Ordre de construction :** la recherche par mots exacts est livrée en E02 et fonctionne seule jusqu'à E03. Elle devient ensuite la recherche de secours.
- **Secours :** si Gemini est en panne, ou si une limite d'IA est atteinte, la Bibliothèque cherche les **mots exacts** dans le titre, les mots-clés et le texte. Cette recherche est faite par la base seule, avec les mêmes droits, et ne coûte rien. L'écran le signale. L'assistant, lui, n'a pas de secours : il a besoin de Gemini pour rédiger.
- **Pourquoi :** avec quelques milliers de passages, la comparaison complète est assez rapide et n'oublie aucun résultat.

### AD-9 — Un seul modèle d'embeddings, en 768 nombres
- **Concerne :** E03, E04.
- **Évite :** des vecteurs impossibles à comparer.
- **Règle :** documents et questions utilisent `gemini-embedding-2` en 768 nombres, avec les préfixes de texte conseillés par Google : `title: … | text: …` pour un passage, `task: search result | query: …` pour une recherche. Changer de modèle oblige à préparer à nouveau tous les documents.
- **Pourquoi :** Google recommande 768, 1 536 ou 3 072 ; le plus petit économise la place gratuite.

### AD-10 — Tout contenu dérivé du personnel reste personnel
- **Concerne :** E04 (INV-5, INV-14, D1), y compris les conversations du tableau de bord.
- **Évite :** une fuite par l'historique plutôt que par le document.
- **Règle :** une réponse est marquée « personnel » si un passage personnel **ou une réponse déjà marquée** a été transmis à l'IA. La RLS masque le texte et les sources de ces réponses quand l'espace est verrouillé. Elles ne sont alors plus transmises à l'IA. L'écran reçoit seulement leur existence, pour afficher « Réponse masquée ».
- **Question et titre [Décision] :** la question liée à une réponse marquée est masquée avec elle, et n'est plus transmise à l'IA. La conversation est marquée aussi : espace verrouillé, la base donne « Conversation personnelle » à la place de son titre.
- **Pourquoi :** le résumé d'un secret reste un secret.

### AD-11 — Réponse au fil de l'eau, avec un vrai bouton « Arrêter »
- **Concerne :** E04 (OKR-3, INV-27).
- **Évite :** un bouton qui cache la réponse pendant que l'IA continue de coûter.
- **Règle :** l'assistant passe par une adresse serveur dédiée, pas par une action de formulaire. Elle envoie des événements : début, texte, sources, fin, erreur. « Arrêter » coupe la connexion ; le serveur arrête Gemini et enregistre le début du texte avec l'état « interrompue ».
- **En deux temps :** la première story livre la réponse complète d'un seul coup, déjà par cette adresse ; la suivante ajoute l'écriture au fil de l'eau [Décision]. Rien n'est ainsi à refaire.
- **Rien ne s'affiche avant la preuve [2027-01-01, story 4.5] :** l'IA rend, dans cet ordre, son verdict, les numéros des passages utilisés, puis son texte. Le serveur vérifie les deux premiers avant d'envoyer le premier mot. Verdict négatif, ou aucune source transmise : l'aveu. Format non suivi : un message d'erreur. Un texte commencé n'est jamais remplacé par l'aveu.
- **Les passages sont des données [INV-17] :** ils partent en JSON, séparés de la consigne (`src/lib/ia/consigne.ts`). L'IA n'a aucun outil, et sa réponse s'affiche comme du texte simple.
- **Réglage :** l'annulation est à activer dans la configuration Vercel (`supportsCancellation`).
- **Pourquoi :** la doc Next.js précise que les actions d'un utilisateur passent une par une ; une réponse longue bloquerait les autres boutons.

### AD-12 — Mot de passe oublié : un lien Supabase, envoyé par Resend
- **Concerne :** E01 (CAP-1, INV-30, OQ-5, H2).
- **Évite :** des e-mails jamais reçus : l'envoi intégré de Supabase est limité aux membres de l'équipe du projet, à 2 par heure.
- **Règle :**
  1. Supabase crée le lien : 30 minutes, un seul usage.
  2. Le lien ouvre notre page « Nouveau mot de passe ». Il est consommé seulement au clic sur « Enregistrer », car certains outils de sécurité ouvrent les liens à l'avance.
  3. Notre serveur accepte 3 demandes par heure et par adresse, que le compte existe ou non.
  4. Après le changement, toutes les sessions et tous les espaces personnels ouverts sont fermés.
  5. Supabase ne reconnaît un mot de passe identique à l'ancien qu'après avoir consommé le lien. Le serveur remet alors à la page une « reprise » : l'accès ouvert par le lien, chiffré avec un secret du serveur, valable seulement avec ce lien et 10 minutes après le premier essai, sans prolongation. Elle reste dans la mémoire de la page, sans cookie, et ne sert plus après le changement. Le lien de l'e-mail, lui, reste refusé partout.
- **Limite connue :** une personne qui interroge Supabase directement évite notre compteur. Les limites de Supabase restent actives : une demande par minute, et 30 e-mails par heure au total au départ.
- **Pourquoi :** Supabase garde la partie sensible, et Resend ne fait que transporter l'e-mail.

### AD-13 — Des limites par personne et un plafond pour toute l'application
- **Concerne :** E03, E04 (INV-34).
- **Évite :** une facture surprise, ou un crédit vidé par quelques comptes, car l'inscription est ouverte.
- **Limites par personne et par jour [Décision] :** 30 questions, 20 résumés, 30 préparations de document et 100 recherches par le sens. Un résumé lit seulement les 50 000 premiers caractères (environ 20 pages) ; l'écran le dit si le texte est plus long.
- **Plafond de l'application :** 1 $ d'IA par jour, tous comptes confondus [Décision].
- **Règle :** avant chaque appel, le serveur réserve le coût maximum possible de cet appel, puis le remplace par le coût réel. Si la réserve dépasse le plafond, l'appel ne part pas. Des demandes simultanées ne peuvent donc pas le franchir.
- **Quand une limite est atteinte :** recherche → mots exacts (AD-8) ; question ou résumé → message ; préparation → le document reste enregistré et lisible, avec le statut « Erreur », la raison et « Réessayer » le lendemain.
- **Remise à zéro :** à minuit, heure de Paris.
- **Limites de Google, offre gratuite [lues dans Google AI Studio le 2026-12-30, pour tout le projet] :**

  | Modèle | Demandes par minute | Tokens par minute | Demandes par jour |
  |---|---|---|---|
  | `gemini-embedding-2` | 100 | 30 000 | 1 000 |
  | `gemini-3.5-flash-lite` | 15 | 250 000 | 500 |

  La base compte avant chaque envoi, et le serveur attend son tour. La journée de Google commence à minuit, heure du Pacifique (9 h à Paris). Google ne dit pas si un envoi groupé compte pour une seule demande : on en compte une par passage. Conséquence : un texte de plus de 80 000 caractères environ (30 pages) prend plus d'une minute, et environ trois textes de la taille maximale épuisent la journée.
- **« Trop de demandes » (429) :** attente de 10, 30 puis 60 secondes, soit 3 nouveaux essais. Ensuite : « Erreur » et « Réessayer ». Une autre panne n'est pas réessayée.
- **Recherches [2026-12-30, story 4.4] :** une recherche n'attend jamais. Si la minute de Google est pleine, ou sans réponse après 8 secondes, les mots exacts prennent le relais. Une recherche envoyée compte, même si Google tombe en panne. Les mêmes mots avec un autre filtre ne comptent pas une deuxième fois pendant 15 minutes.
- **Questions [Décision du 2027-01-01, story 4.5, migration 0015] :** toute réponse compte dans les 30, même l'aveu, et même coupée après un début de texte ; une panne sans aucun texte ne compte pas. Le coût réel compte toujours dans le plafond. Une question réserve deux fois : sa recherche, puis sa rédaction. Elle n'attend jamais : si la minute de Google est pleine, pour la recherche ou pour la rédaction, rien ne part et l'écran demande de réessayer dans une minute. Délai total : 30 secondes, dont 8 pour la recherche. Elle ne compte pas dans les 100 recherches.
- **Ce qui compte :** chaque préparation commencée, « Réessayer » compris. Un refus ne compte pas, y compris celui du plafond commun.
- **Estimation des tokens :** comptée large pour du français. Une longue suite de codes sans mots peut la dépasser un peu ; le vrai coût la remplace après l'appel.
- **Exception :** le script de démonstration n'est compté dans aucune de ces limites. Il se lance à la main, jamais depuis l'application.
- **Essais de qualité [Décision] :** pour rejouer les questions de contrôle plusieurs fois le même jour, on relève la limite de questions dans la configuration, puis on la remet à 30. Le plafond de 1 $ reste actif.
- **Dernière barrière :** avant la mise en ligne, on achète chez Google 5 $ de crédit **sans recharge automatique**. Une fois épuisé, l'IA s'arrête et rien d'autre n'est facturé. Jusque-là, l'offre gratuite ne facture rien [Décision du 2026-12-28].
- **Limite connue :** en préparant beaucoup de documents énormes, une seule personne peut atteindre le plafond et priver les autres d'IA jusqu'à minuit. La bibliothèque et la recherche par mots exacts continuent de marcher.
- **Pourquoi :** le pire cas est connu à l'avance ; voir [Pire coût par jour](#pire-coût-par-jour).

### AD-14 — Aucune donnée d'utilisateur dans le cache partagé
- **Concerne :** tous les lots.
- **Évite :** que la page d'un utilisateur soit servie à un autre.
- **Règle :** le projet active déjà `cacheComponents` : Next.js ne met en cache que ce qu'on désigne. On n'utilise jamais `use cache` pour des documents, conversations ou profils. Ces blocs se chargent derrière un squelette (`Suspense`).
- **Mémoire des recherches [2026-12-30] :** le serveur garde 15 minutes le vecteur d'une recherche partagée, rangé par personne. Il ne garde ni les résultats, ni rien d'une recherche dans l'espace personnel.
- **Pourquoi :** la confidentialité passe avant un petit gain de vitesse, et les squelettes sont déjà prévus dans l'UX.

## Règles communes

### Comptes
- Supabase Auth gère les comptes, avec un mot de passe de 8 à 64 caractères, avec une majuscule, une minuscule, un chiffre et un signe, sans accent ni trait d'union [D5, décision du 2026-12-23].
- Un nouveau compte est toujours **collaborateur**. Le rôle est écrit par la base, jamais lu dans les données envoyées par l'utilisateur (INV-13).
- Le compte administrateur de **développement** est créé en E01, par une opération lancée à la main avec l'accord du porteur de projet. Celui de la **démonstration** est créé en E02, avec les données de démonstration [Décision].
- L'adresse e-mail n'est pas vérifiée à l'inscription [Décision, H1].
- Le portier renvoie un visiteur vers `/connexion`, puis vers la page demandée. Seule une adresse **interne** est acceptée pour ce retour.
- Chaque page et chaque action revérifie la session. La doc Next.js 16 déconseille de compter sur le portier seul.
- Cette vérification demande à Supabase si la session existe encore (`getUser`) [Décision du 2026-12-23]. `getClaims`, utilisé par le portier, ne suffit pas : il accepte une session fermée jusqu'à son expiration, 1 heure par défaut.
- **Limite connue :** une personne qui interroge Supabase directement, sans passer par l'application, garde ses droits jusqu'à cette expiration. L'espace personnel reste protégé, car son ouverture est supprimée (AD-3).
- « Se déconnecter » ferme seulement la session de l'appareil utilisé (portée `local` de Supabase) [Décision du 2026-12-23]. Seul un changement de mot de passe ferme toutes les sessions (AD-12).

### Changements et vérifications de la base

Règles de la formation [Décision du 2026-12-23] :

- **Migration :** l'IA écrit un fichier SQL numéroté dans `supabase/migrations/`. Après son accord, le porteur de projet le lance lui-même dans le SQL Editor, une seule fois et dans l'ordre. Aucun outil Supabase en ligne de commande n'est utilisé.
- **Droits sur les tables [Décision du 2026-12-23] :** chaque migration qui crée une table active la RLS et donne explicitement (`GRANT`) les droits strictement nécessaires à `anon` (visiteur), `authenticated` (utilisateur connecté) et `service_role` (clé secrète). Elle ne compte jamais sur les droits automatiques de Supabase, et retire (`REVOKE`) les droits inutiles. Un rôle qui n'a besoin de rien ne reçoit rien. La RLS choisit les lignes ; ces droits choisissent les actions permises : il faut les deux.
- **Suivi :** Supabase ne note pas ce qui est lancé dans le SQL Editor. La date de lancement est donc écrite dans le suivi du sprint.
- **Vérification de sécurité :** l'IA écrit un script SQL dans `supabase/verifications/`. Il crée ses propres comptes fictifs, joue les accès interdits à la place d'un visiteur, d'un collaborateur ou de l'administrateur, contrôle que la RLS est active et que chaque rôle a exactement les droits prévus, affiche « OK » ou « ÉCHEC » pour chaque test, puis **annule tout**, même en cas d'erreur. Le SQL Editor montre surtout le dernier résultat : le script les présente donc tous ensemble.
- **Comptes d'essai :** aucun script ne s'y connecte. Le porteur de projet les utilise à l'écran.
- **Limite connue :** ce script contrôle les règles de la base, pas les réglages des comptes ni les écrans. Ceux-ci se vérifient dans Supabase et dans le navigateur.

### Droits d'accès

| Action | Collaborateur | Administrateur |
|---|---|---|
| Lire un document partagé | Oui | Oui |
| Ajouter un document | Oui | Oui |
| Modifier ou supprimer un document partagé | Les siens | Tous |
| Lire, modifier ou supprimer un document personnel | Les siens, espace ouvert | Les siens, espace ouvert |
| Changer la visibilité d'un document | Non | Non |
| Gérer les catégories, voir la liste des utilisateurs | Non | Oui |
| Lire une conversation | Les siennes | Les siennes |

Chaque droit est contrôlé trois fois : l'écran n'affiche pas le bouton, le serveur vérifie, la base refuse. **Seule la base fait foi.**

### Gestion des erreurs

Le serveur renvoie toujours un **code stable** et jamais de détail technique. Les phrases affichées viennent d'[EXPERIENCE.md](EXPERIENCE.md#états-communs). Pour la recherche, une limite ou une panne n'est pas une erreur : le serveur renvoie des résultats par mots exacts et le signale.

| Code | Situation | Ce que voit l'utilisateur |
|---|---|---|
| `SESSION_EXPIREE` | Plus connecté | Retour à la connexion, puis à la page |
| `IDENTIFIANTS_INCORRECTS` | Mauvais e-mail ou mauvais mot de passe, sans dire lequel | « Adresse e-mail ou mot de passe incorrect. » |
| `TROP_DE_TENTATIVES` | Connexion ou inscription : limite d'essais de Supabase atteinte | « Trop d'essais. Patientez quelques minutes puis réessayez. » |
| `INTROUVABLE` | Absent **ou** interdit, sans distinction | « Ce contenu n'existe pas ou ne vous est pas accessible. » |
| `ESPACE_VERROUILLE` | Contenu personnel de la personne qui demande, espace fermé (AD-3) | Fenêtre du code, sans titre ni nombre |
| `CODE_FAUX`, `ESPACE_BLOQUE` | Mauvais code, ou 5 erreurs | Essais restants, ou heure de déblocage |
| `CHAMPS_INVALIDES` | Formulaire incorrect | Message sous chaque champ |
| `TROP_DE_DEMANDES` | Lien demandé plus de 3 fois par heure | Délai d'attente |
| `QUOTA_ATTEINT` | Limite d'une personne : questions, résumés ou préparations | Le message de la limite concernée, dans EXPERIENCE.md. Exemple : « Vous avez atteint la limite de 30 questions pour aujourd'hui… » |
| `PLAFOND_ATTEINT` | Plafond quotidien de toute l'application | « L'assistant a atteint sa limite d'utilisation pour aujourd'hui… » |
| `IA_INDISPONIBLE` | Panne, crédit épuisé ou 30 secondes sans réponse | « L'assistant est indisponible pour le moment… » + « Réessayer » |
| `ERREUR_INTERNE` | Imprévu | « Impossible de charger… » + « Réessayer » |

### Ce que le navigateur retient

| Donnée | Règle |
|---|---|
| Brouillon de question | Lié au compte. Conservé si la session expire et rendu à la **même** personne après sa reconnexion. Effacé à la déconnexion volontaire et à la fermeture de l'onglet. |
| 3 derniers documents ouverts (Ctrl + K) | Liés au compte. Seuls leurs identifiants sont gardés, jamais les titres : la base redonne les titres autorisés, donc rien de personnel si l'espace est verrouillé. Effacés à la déconnexion volontaire, conservés si la session expire. |
| Cookie de connexion | Il n'a pas de durée : le navigateur l'efface en se fermant. Effacé aussi à la déconnexion. Avec le cookie d'activité, le seul de l'application. Aucun cookie de publicité ni de mesure d'audience ; en ajouter un obligerait à demander l'accord. |
| Cookie d'activité (`nexamind-activite`) | L'heure de la dernière activité et le numéro de la session, signés avec le secret du serveur ; illisible par la page. Le portier et chaque page refusent la session après 30 minutes, ou si ce cookie manque, est faux ou vient d'une autre session. Le portier ferme alors aussi la session dans Supabase, s'il répond. Limite : cette règle est appliquée par notre serveur, pas par la base [Décision du 2026-12-26]. |
| Fenêtre des cookies déjà lue | Un simple repère, sans lien avec le compte. Conservé à la déconnexion. |
| Dernière ouverture de l'espace | Un numéro au hasard, changé à chaque bon code. Il relie les onglets : une ancienne demande de verrouillage ne referme pas un espace rouvert depuis. Il n'ouvre rien et ne dit rien de la personne. |
| Verrouillage en attente | Le numéro de l'ouverture à refermer, tant que la base ne l'a pas confirmé. Une page rechargée ou un onglet neuf reste ainsi masqué et reprend les essais. Effacé à la confirmation. |
| Texte d'un document personnel | Jamais enregistré dans le navigateur. Le formulaire en cours reste seulement en mémoire, dans la page ouverte. |

Un autre compte connecté sur le même ordinateur ne voit jamais les données liées au compte. La déconnexion volontaire les efface dans tous les onglets.

### Journaux
Les journaux techniques ne contiennent jamais de code, mot de passe, question, réponse ou texte de document.

### Conventions

| Sujet | Règle |
|---|---|
| Langue | Interface, tables et noms métier en français sans accent ; mots techniques en anglais |
| Noms | Tables et colonnes en `minuscules_avec_tirets_bas` ; fichiers en `minuscules-avec-tirets` |
| Identifiants | UUID (suite aléatoire), pour qu'on ne puisse pas deviner une adresse |
| Dates | Enregistrées en temps universel (UTC), affichées à l'heure de Paris |
| Modifications | Actions serveur de Next.js ; adresses dédiées pour l'assistant et l'envoi du texte d'un document (`/api/documents`), car Next.js limite une action à 1 Mo |
| Changements de la base | Uniquement par un fichier de `supabase/migrations/`, lancé par le porteur de projet dans le SQL Editor ; jamais de changement sans fichier |
| Statuts en direct | L'écran redemande le statut toutes les 3 secondes, seulement pendant une préparation |
| Réglages | Noms des modèles, prix, seuil, limites et plafond dans un seul fichier de configuration |
| Clés | Dans `.env.local` et dans Vercel, jamais dans Git : le dépôt GitHub est public. Même règle pour les mots de passe et les codes des comptes d'essai et de démonstration [Décision]. Seules les variables `NEXT_PUBLIC_` atteignent le navigateur |

## Hébergement et coûts

### Où tourne quoi

| Environnement | Application | Base Supabase | Usage |
|---|---|---|---|
| **Développement** | Votre ordinateur | Projet existant | Construire et tester |
| **Démonstration** | Vercel, `nexamind.kerynovia.com` [Décision] | Second projet gratuit [Décision] | Jury |

La mise en ligne sur Vercel et la création du second projet Supabase se font **après l'IA**, à la séquence 12 de la formation (story 2.14) [Décision du 2026-12-23]. Jusque-là, tout se vérifie sur l'ordinateur de développement.

Deux bases évitent qu'un essai raté abîme la démonstration. L'offre gratuite de Supabase permet deux projets.

- **Nom de domaine :** `kerynovia.com` suffit. Il n'a pas besoin d'hébergement : on ajoute seulement des lignes DNS chez OVH, où le porteur de projet a accès à la zone DNS, pour Vercel et pour Resend. Les e-mails partent du sous-domaine `envoi.kerynovia.com`.
- **Resend (état au 2026-12-22) :** le domaine `envoi.kerynovia.com` est vérifié, dans la région Irlande (`eu-west-1`), et ses lignes DNS sont en place chez OVH, DMARC compris. Il reste, dans la tâche 8 du lot E01, à créer la clé Resend et à régler l'envoi des e-mails dans Supabase.
- **Région :** Vercel s'exécute aux États-Unis par défaut. La base Supabase de développement est à Francfort (`eu-central-1`) : on choisit donc Francfort (`fra1`) dans Vercel, et la même région pour la base de démonstration, pour réduire l'attente.
- **Durée :** Vercel accepte jusqu'à 300 secondes par demande en offre Hobby ; l'assistant est limité à 60.

### Réglages à faire dans chaque projet Supabase

À faire dans le projet de développement puis dans celui de démonstration, **toujours avec l'accord du porteur de projet**. La colonne « Lot » vaut pour le projet de développement ; en démonstration, tous les réglages et toutes les migrations se refont au moment de la mise en ligne (story 2.14).

| Réglage | Valeur | Lot |
|---|---|---|
| Région | Francfort (`eu-central-1`), choisie à la création | E01 |
| Vérification de l'e-mail à l'inscription | Désactivée (H1) | E01 |
| Durée du lien envoyé par e-mail | 30 minutes | E01 |
| Longueur du mot de passe | 8 à 64 caractères | E01 |
| Envoi des e-mails (SMTP) | Resend, depuis `envoi.kerynovia.com` (domaine vérifié ; clé et réglage à faire en tâche 8) | E01 |
| Texte de l'e-mail | En français, avec un lien vers notre page « Nouveau mot de passe » | E01 |
| Adresses de retour autorisées | Celles de notre application seulement | E01 |
| Extension `pgvector` | Activée par migration | E03 |

### Coût au démarrage

| Service | Offre | Coût | Limite à connaître |
|---|---|---|---|
| Vercel | Hobby | 0 € | Usage personnel et non commercial |
| Supabase | Free | 0 € | 500 Mo de base, 1 Go de fichiers, mise en pause si peu d'activité pendant 7 jours, aucune sauvegarde automatique |
| Resend | Free | 0 € | 100 e-mails par jour |
| Gemini, pendant la construction | Gratuite | 0 € | Données inventées seulement ; limites du compte à lire dans Google AI Studio |
| Gemini, dès la mise en ligne | Crédit prépayé, sans recharge automatique | **environ 5 $, une fois** | Environ 2 000 questions |
| Nom de domaine | Déjà acheté | 0 € de plus | Renouvellement annuel habituel |
| **Total** | | **environ 5 $** | |

**Pourquoi payer Gemini ?** Ses conditions imposent le mode payant dès que l'application est proposée à des utilisateurs en Europe. Le mode gratuit sert seulement tant que vous développez seul. Le crédit est donc acheté avant la mise en ligne (story 2.14) [Décision du 2026-12-28].

**Calcul du coût d'une question** (estimation) : environ 4 000 tokens lus à 0,30 $ le million, plus 500 tokens écrits à 2,50 $ le million, soit environ 0,0025 $.

### Pire coût par jour

Estimation pour **une personne** qui utiliserait toutes ses limites, avec les plus gros textes permis. On compte prudemment 3 caractères par token.

| Usage | Maximum par jour | Coût maximum de l'unité | Par jour |
|---|---|---|---|
| Questions | 30 | 0,0055 $ (5 000 tokens lus, 1 500 écrits, plus la recherche) | 0,17 $ |
| Résumés | 20 | 0,0076 $ (17 000 tokens lus, 1 000 écrits) | 0,15 $ |
| Préparations | 30 | 0,037 $ (500 000 caractères, avec 10 % de répétition entre passages) | 1,10 $ |
| Recherches | 100 | 0,00014 $ (700 tokens) | 0,01 $ |
| **Total pour une personne** | | | **environ 1,43 $** |

| Situation | Pire coût par jour |
|---|---|
| 50 personnes, sans plafond commun | environ 72 $, arrêté à 5 $ par le crédit prépayé |
| **Toute l'application, avec le plafond** | **1 $**, quel que soit le nombre de comptes |

- **Pourquoi 1 $ :** cela permet environ 400 questions ordinaires par jour. L'usage prévu pour 50 personnes est d'environ 50 par jour ouvré.
- **Dans le pire cas**, le crédit de 5 $ dure au moins 5 jours.
- **Le script de démonstration** est hors plafond. Pour 15 à 20 documents courts, chaque chargement coûte quelques centimes au maximum.
- Ces maximums supposent que le serveur limite la taille de chaque appel, dont la question à 2 000 caractères [Décision].

### Coût en usage réel, pour 50 utilisateurs

Estimation si NexaWorks était une vraie entreprise, avec 20 questions par personne et par mois :

| Service | Par mois |
|---|---|
| Vercel Pro (une personne qui développe) | 20 $ |
| Supabase Pro (pas de pause, sauvegardes chaque jour) | 25 $ |
| Gemini (1 000 questions) | environ 3 $ |
| Resend Free | 0 $ |
| **Total** | **environ 48 $** |

### Avant la soutenance
- Ouvrir l'application chaque jour la semaine précédente, pour éviter la mise en pause de Supabase.
- Vérifier le crédit Gemini restant et la consommation du jour ; relever le plafond si besoin.
- Recharger la base de démonstration avec le script de données.
- Exporter une copie de la base.

### Mesures
Les tables de l'application suffisent. `usages_ia` donne le délai avant le début de réponse (OKR-3), et les dates des documents donnent le temps de préparation (OKR-5). Vercel ne garde ses journaux qu'une heure en offre gratuite.

### Organisation du code

```text
src/
  proxy.ts            le portier (existant)
  app/                les écrans, aux adresses d'EXPERIENCE.md
  components/         les composants de DESIGN.md
  lib/
    supabase/         connexion à Supabase (existant), dont admin/
    donnees/          couche d'accès aux données
    ia/               module IA, seul à connaître Gemini
    pdf/              lecture des PDF, côté navigateur
supabase/
  migrations/         changements de la base, lancés dans le SQL Editor
  verifications/      scripts SQL de sécurité, qui annulent tout à la fin
  operations/         données de démonstration, nettoyage, rôle administrateur
tests/                règles du code, sans connexion à Supabase
```

## Contraintes C1 à C4

| Contrainte d'[EXPERIENCE.md](EXPERIENCE.md#contraintes-impératives) | Ce que l'architecture apporte |
|---|---|
| **C1 — Couleur de confidentialité** | La visibilité accompagne toujours un document ou une source. Un **seul** composant de badge affiche icône, couleur et mot. |
| **C2 — Tous les états** | Codes d'erreur stables, squelettes et statuts communs. Essais et blocage comptés par le serveur (AD-4), donc conservés après un rechargement. |
| **C3 — Boutons Modifier et Supprimer** | Le serveur envoie « peut modifier » avec chaque document. L'écran n'ajoute pas le bouton si la réponse est non, et la base refuse l'action (AD-2). |
| **C4 — Ordinateur et téléphone** | Une seule mise en page, adaptée par la largeur d'écran avec Tailwind. À vérifier à chaque lot à 1280, 768, 390 et 320 px. |

## Qui construit quoi

| Lot | Apporte aux lots suivants | Décisions à respecter |
|---|---|---|
| **E01 — Comptes et espaces** | Session, rôles, espace personnel, fonction « cet espace est-il ouvert ? », codes d'erreur, envoi d'e-mails, compte administrateur de développement | AD-1 à AD-5, AD-12, AD-14 |
| **E02 — Bibliothèque** | Documents, fichiers, catégories, versions, recherche par mots exacts, lien entre document personnel et espace, données de démonstration | AD-2, AD-3, AD-5 à AD-8, AD-14 |
| **E03 — Recherche** | Passages, vecteurs, recherche par le sens, limites et plafond d'IA | AD-2, AD-3, AD-5, AD-7 à AD-9, AD-13 |
| **E04 — Assistant** | Conversations, sources, résumés, parties IA du tableau de bord, mise en ligne | AD-2, AD-3, AD-8 à AD-11, AD-13, AD-14 |
| **E05 — Tableau de bord** | Accueil sans IA, préférences, palette de recherche | AD-2, AD-3, AD-14 |

L'ordre du tableau est l'ordre de construction [Décision du 2026-12-28]. Une exception : les dernières stories d'E04 (IA sur l'accueil, mise en ligne, contrôle de qualité) viennent après E05. À la fin d'E05, l'application reste utilisable avec l'IA coupée.

**Trois points à partager entre lots :**
- E02 pose la version (dès la story 2.6, qui modifie un document) et le statut ; E03 y branche la préparation. Avant E03, un document passe directement à « Prêt », et l'écran n'affiche pas de statut (voir [EXPERIENCE.md](EXPERIENCE.md#avant-larrivée-de-lia)).
- E01 donne à chaque espace personnel son identifiant et livre la fonction « cet espace est-il ouvert ? ». E02 crée les documents et relie chaque document personnel à **un** espace précis [Décision]. L'archivage (INV-9, INV-28, INV-29) pourra ainsi s'ajouter sans refaire la base.
- Quand l'espace est verrouillé, la base répond « 0 document ». L'écran doit donc demander l'état de l'espace, et afficher « — · Verrouillé » plutôt que « 0 ».

## Vérification BMAD

Contrôle du 2026-12-22 sur le PRD et l'UX. C'est une relecture des documents : chaque lot devra encore tester ces points dans l'application.

### Fonctionnalités et écrans

| Fonctionnalité du PRD | Écran de l'UX | Briques | Décisions | Lot |
|---|---|---|---|---|
| CAP-1 Compte sécurisé | 1 Connexion, 2 Inscription, 10 Mot de passe oublié | Portier, Supabase Auth, Resend | AD-2, AD-12, AD-14 | E01 |
| CAP-2 Espace personnel protégé | 6 Espace personnel, coffre de la barre latérale | Serveur, base | AD-3, AD-4 | E01 |
| CAP-3 Ajout de contenus | 8 Ajouter ou modifier | Navigateur, fichiers, base | AD-6 | E02 |
| CAP-4 Organisation et gestion | 5 Bibliothèque, 7 Document, 8 Ajouter ou modifier | Accès aux données, base, fichiers | AD-2, AD-7 | E02 |
| CAP-5 Résumé automatique | 7 Document, 8 Ajouter ou modifier | Module IA, Gemini | AD-13 | E04 |
| CAP-6 Préparation pour l'IA | Statuts dans 5, 7 et 9 | Module IA, Gemini, pgvector | AD-7, AD-9, AD-13 | E03 |
| CAP-7 Recherche | 5 Bibliothèque, 6 Espace personnel, palette Ctrl + K | Base, pgvector, Gemini, mots exacts en secours | AD-8, AD-9, AD-13 | E02 (mots exacts), E03 (sens) |
| CAP-8 Assistant | 4 Assistant | Module IA, Gemini, base | AD-8 à AD-11, AD-13 | E04 |
| CAP-9 Historique | 4 Assistant, 3 Tableau de bord | Base | AD-10 | E04 |
| CAP-10 Tableau de bord | 3 Tableau de bord | Accès aux données, base (`preferences`) | AD-2, AD-10, AD-14 | E05 (sans IA), E04 (question et conversations) |
| CAP-11 Contenu de démonstration | Visible dans 5 | Script de données | AD-5, AD-13 | E02 |
| CAP-12 Administration | 9 Administration | Accès aux données, base | AD-2, AD-5 | E01, E02 |
| Accès refusé (INV-1, INV-3) | Page introuvable / accès refusé | Portier, base | AD-2 | E01 |

### Touches signature

| Touche | Ce qui la rend possible |
|---|---|
| S1 Passage surligné, S2 Ligne de preuve | Source citée (extrait) et dates du document |
| S3 Coffre à minuterie | Table des ouvertures, horloge de la base (AD-3) |
| S4 Ctrl + K | Identifiants gardés par le navigateur, titres redonnés par la base |
| S5 Premiers pas, S6 Nouveautés | Table `preferences` |
| S7 Constellation | Écran seul |

### Règles métier

| Règles | Où elles sont appliquées |
|---|---|
| INV-1 | Portier, puis chaque page et chaque action |
| INV-2 à INV-4, INV-10 à INV-14, INV-21, INV-31 | Base (AD-2) |
| INV-5 à INV-8, INV-16, INV-24, INV-25 | Base et serveur (AD-3, AD-4, AD-10) |
| INV-9, INV-28, INV-29 | Prévues dans les données ; construites en fin d'E01 si le temps le permet |
| INV-15, INV-33 | Fonction de recherche (AD-8) |
| INV-17 à INV-20, INV-27 | [Assistant IA](#assistant-ia) : passages numérotés, sources vérifiées par le code, aveu d'ignorance, délai de 30 secondes |
| INV-22, INV-23 | Serveur et Supabase Auth (AD-4, AD-5) |
| INV-26, INV-32 | Modification et suppression (AD-6, AD-7) |
| INV-30 | Lien par e-mail (AD-12) |
| INV-34 | Limites et plafond (AD-13) |

Les mesures OKR-1 à OKR-4 sont vérifiées par les contrôles de [Assistant IA](#assistant-ia). L'OKR-5 se mesure avec les dates des documents, et l'OKR-6 avec une personne qui découvre l'application.

## Décisions laissées aux lots

| Sujet | Lot | À décider quand |
|---|---|---|
| Colonnes exactes et règles RLS détaillées | Chaque lot | Au début du lot |
| Taille des passages (1 800 caractères, dont 180 répétés, pour commencer) et seuil de ressemblance | E03 | Avec les 10 recherches de test |
| Consignes données à l'IA, réglage de sa réflexion | E04 | Avec les questions de test |
| Suppression automatique des archives après 30 jours | E01, si le temps le permet | Si l'archivage est construit |
| Nettoyage des fichiers abandonnés, ou dont l'effacement a échoué | E02 | Si la place gratuite se remplit |
| Affichage d'une source dont le document a été modifié depuis la réponse | E04 | Au début du lot |
| Index de recherche approximatif | Après le MVP | Si la recherche dépasse 1 seconde |

## Hypothèses à confirmer

HA-1 à HA-4, HA-8 et HA-9 ont été validées le 2026-12-22. HA-5 à HA-7 seront ajustées avec les tests.

| # | Hypothèse | Si elle est fausse |
|---|---|---|
| HA-1 | `kerynovia.com` plutôt que `.fr`, avec `nexamind.` pour l'application et `envoi.` pour les e-mails | On remplace le nom, rien d'autre ne change |
| HA-2 | Le porteur de projet a accès à la zone DNS de `kerynovia.com`, chez OVH (**confirmée le 2026-12-22**) | Sans cet accès, ni l'adresse de l'application ni les e-mails ne fonctionneraient |
| HA-3 | Second projet Supabase gratuit pour la démonstration | On garde un seul projet, avec plus de risque |
| HA-4 | Texte d'un document limité à 500 000 caractères (environ 200 pages) ; au-delà, un message le signale | On change la limite dans les réglages |
| HA-5 | 8 passages au maximum par question | E03 et E04 ajusteront avec les tests |
| HA-6 | 20 résumés par jour et par personne | On change le nombre dans les réglages |
| HA-7 | La question précédente aide à comprendre la suivante | E04 choisira une autre méthode si les tests échouent |
| HA-8 | Plafond de 1 $ d'IA par jour pour toute l'application (**confirmée le 2026-12-22**) | On change le montant dans les réglages |
| HA-9 | Une question fait 2 000 caractères au maximum (**confirmée le 2026-12-22**) | On change la limite, et on recalcule le pire coût |

## Questions ouvertes

| Question | Proposition | Qui répond | Pour quand |
|---|---|---|---|
| Que faire si un nouveau code est identique à celui d'un espace archivé ? | À étudier : le refuser révélerait l'ancien code | Porteur de projet | Seulement si l'archivage est construit |

**Tranchée le 2026-12-30 :** les limites de Gemini sont lues et notées dans [AD-13](#ad-13--des-limites-par-personne-et-un-plafond-pour-toute-lapplication).

**Tranchée le 2026-12-22 :** un document d'un espace archivé ne peut pas être déplacé ; l'archive s'ouvre en lecture seule.

## Sources vérifiées

Consultées le 2026-12-22. Les prix et limites peuvent changer. Relus le 2026-12-30 pour Gemini : les noms `gemini-embedding-2` et `gemini-3.5-flash-lite` (versions stables), le prix de 0,20 $ par million de tokens, les 768 nombres et la forme du texte à envoyer. Relus le 2027-01-01 : `gemini-3.5-flash-lite` est stable et sans date d'arrêt, à 0,30 $ (lecture) et 2,50 $ (écriture, réflexion comprise) par million de tokens.

- **Gemini :** [prix](https://ai.google.dev/gemini-api/docs/pricing), [conditions](https://ai.google.dev/gemini-api/terms), [facturation](https://ai.google.dev/gemini-api/docs/billing), [embeddings](https://ai.google.dev/gemini-api/docs/embeddings), [dates de retrait des modèles](https://ai.google.dev/gemini-api/docs/deprecations)
- **Supabase :** [e-mails](https://supabase.com/docs/guides/auth/auth-smtp), [offres et quotas](https://supabase.com/docs/guides/platform/billing-on-supabase), [taille des fichiers](https://supabase.com/docs/guides/storage/uploads/file-limits), [mise en pause](https://supabase.com/docs/guides/platform/free-project-pausing), [contenu d'une session](https://supabase.com/docs/guides/auth/jwt-fields), [clés](https://supabase.com/docs/guides/getting-started/api-keys)
- **Vercel :** [limites](https://vercel.com/docs/functions/limitations), [offre Hobby](https://vercel.com/docs/plans/hobby), [annulation d'une demande](https://vercel.com/docs/functions/functions-api-reference)
- **Resend :** [prix](https://resend.com/pricing), [branchement sur Supabase](https://resend.com/docs/send-with-supabase-smtp)
- **Next.js 16.5.3 :** documentation installée dans le projet (`proxy`, `after`, `serverActions`, `cacheComponents`, sécurité des données)
