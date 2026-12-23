---
title: "NexaMind AI — PRD du MVP"
template: prd
version: 1.13.0
status: final
created: 2026-12-20
updated: 2026-12-23
sources:
  - docs/note-de-cadrage.md.odt
  - "Challenge NexaMind AI (énoncé de la formation, fourni en conversation le 2026-12-20)"
  - "Atelier PRD avec le porteur de projet, 2026-12-20 (décisions notées [Décision])"
  - "Atelier UX et vérification BMAD, 2026-12-21 : mot de passe oublié à double vérification"
  - "Révision du planning, 2026-12-21 : mot de passe oublié par e-mail seul, archivage de l'espace personnel en fin d'E01, texte des PDF extrait dans le navigateur"
  - "Décision du porteur de projet, 2026-12-22 : ni SMS ni numéro de mobile dans le MVP (budget 0 €) ; mot de passe oublié par le lien e-mail natif de Supabase Auth"
  - "Architecture validée par le porteur de projet, 2026-12-22 : docs/ARCHITECTURE.md (OQ-1, OQ-4 et OQ-5 tranchées)"
  - "Vérification de l'architecture, 2026-12-22 : INV-31 à INV-34 ajoutées (catégorie des documents personnels, suppression complète, recherche de secours, limites d'IA)"
  - "Découpage en epics et sprints validé par le porteur de projet, 2026-12-22 : docs/epics.md (IA en dernier, calendrier jusqu'au 25 janvier 2027)"
  - "Contrôle de préparation, corrections validées par le porteur de projet, 2026-12-22 : docs/controle-preparation.md (INV-22, OQ-2, règle de report)"
  - "Règles de la formation, données par le porteur de projet, 2026-12-23 : IA à la séquence 9, mise en ligne à la séquence 12, donc après l'IA ; dates du plan données comme repères, la qualité passe avant"
---

# NexaMind AI — PRD du MVP

> **Qui lit ce document :** le porteur du projet, le jury de la formation et les assistants IA qui construiront l'application.
> **Ce qu'il fixe :** à quoi sert le MVP, ce qu'il contient, les règles à ne jamais enfreindre et comment on juge la réussite. Il ne décrit pas les écrans ni le code : chaque lot aura son propre document détaillé.

**D'où vient chaque exigence ?** Chaque exigence porte une étiquette :

| Étiquette | Signification |
|---|---|
| **[Challenge]** | Écrit dans l'énoncé du challenge NexaMind AI |
| **[Cadrage]** | Écrit dans la [note de cadrage](../../../docs/note-de-cadrage.md.odt) |
| **[Décision]** | Choisi ou confirmé par le porteur de projet pendant l'atelier PRD et la vérification du 2026-12-20 |
| **[Hypothèse]** | Proposé par l'assistant pour combler un point flou : à confirmer ou corriger |

## Sommaire

- [Lexique](#lexique) — les mots techniques expliqués simplement
- [Problème et utilisateurs](#problème-et-utilisateurs) — pourquoi, pour qui, quels besoins
- [Objectifs et critères de réussite](#objectifs-et-critères-de-réussite) — comment on note le MVP
- [Périmètre du MVP et hors-périmètre](#périmètre-du-mvp-et-hors-périmètre) — dedans, plus tard, jamais
- [Règles métier](#règles-métier) — les règles qu'aucune partie de l'application ne peut enfreindre
- [Notions partagées et briques externes](#notions-partagées-et-briques-externes) — les objets manipulés et les services utilisés
- [Parcours utilisateurs](#parcours-utilisateurs) — cinq scénarios de bout en bout
- [Fonctionnalités (capacités)](#fonctionnalités-capacités) — la liste obligatoire, avec leurs critères de réussite
- [Découpage en lots (epics)](#découpage-en-lots-epics) — l'ordre de construction
- [Décisions reportées et risques](#décisions-reportées-et-risques) — questions ouvertes et dangers

## Lexique

| Terme | Explication simple |
|---|---|
| **PRD** | « Product Requirements Document » : le document qui dit ce que le produit doit faire, pour qui, et comment juger la réussite. |
| **MVP** | « Produit minimum viable » : la plus petite version complète et utilisable, assez bonne pour être montrée et testée. |
| **Persona** | Un utilisateur type, décrit comme une vraie personne, pour garder en tête ses besoins. |
| **RAG** | « Génération augmentée par recherche » : avant de répondre, l'IA reçoit les passages des documents de l'entreprise les plus proches de la question, et répond à partir d'eux. |
| **Découpage (chunk)** | Couper un document en petits passages de quelques paragraphes, plus faciles à retrouver. |
| **Vectorisation (embedding)** | Transformer un passage en une suite de nombres qui représente son sens. Deux passages au sens proche ont des nombres proches. |
| **Base vectorielle** | La base qui stocke ces suites de nombres et retrouve en une fraction de seconde les passages au sens le plus proche d'une question. Ici : l'extension *pgvector* de Supabase. |
| **Recherche sémantique** | Une recherche par le sens et non par les mots exacts. « Comment facturer un freelance ? » retrouve un document intitulé « Procédure de facturation des indépendants ». |
| **Objectif / OKR** | Un résultat à atteindre et ses mesures chiffrées. Chaque mesure a trois niveaux : minimum, objectif, excellent. |
| **Règle métier (invariant)** | Une règle qui doit toujours être vraie, quoi qu'il arrive. Elle est vraie ou fausse, sans entre-deux. |
| **Lot (epic)** | Un morceau du produit qu'on construit puis qu'on peut montrer seul. |
| **Codes de référence** | Des numéros pour citer un élément sans ambiguïté : **OKR-** critère de réussite, **INV-** règle métier, **CAP-** fonctionnalité, **UJ-** parcours utilisateur, **E0** lot, **OQ-** question ouverte. |
| **Règles de sécurité sur les lignes (RLS)** | Des règles écrites dans la base Supabase elle-même : par exemple « un document personnel n'est lisible que par son auteur ». La base les applique à chaque lecture, quelle que soit la page qui demande. |

## Problème et utilisateurs

**Le problème [Challenge].** NexaWorks, une jeune entreprise fictive qui accompagne des indépendants, des petites entreprises et des équipes projet, a accumulé beaucoup d'informations dispersées : documents internes, notes de réunion, FAQ, procédures, fiches projets, comptes rendus clients, historiques de tâches.
- Les collaborateurs perdent du temps à chercher.
- Les réponses varient d'une personne à l'autre.
- Des connaissances utiles dorment.
- Les nouveaux arrivants montent lentement en compétence.

**Le produit [Challenge] [Décision].** NexaMind AI est une **plateforme collaborative interne** :
- Elle est livrée **pré-remplie** avec les ressources de l'entreprise [Décision].
- Un **administrateur** l'alimente et veille à son bon fonctionnement [Décision].
- Les collaborateurs y **partagent** leurs propres contenus, et ne modifient que ceux-là [Décision].
- Chacun dispose d'un **espace personnel protégé par un code** pour ses dossiers clients, qui ne peuvent pas être partagés [Décision].
- Un **assistant IA** répond aux questions à partir des documents, en citant ses sources [Challenge] [Cadrage].

**Pourquoi ce MVP.** Il doit prouver, devant le jury, qu'une logique RAG fonctionne de bout en bout sur 15 à 20 documents fictifs réalistes, avec des sources citées [Cadrage]. Il doit aussi prouver que les données personnelles restent étanches [Décision].

**Les utilisateurs et leurs besoins**

| Persona | Qui | Son besoin principal | Source |
|---|---|---|---|
| **Le collaborateur / consultant** (utilisateur principal) | Gère des dossiers et répond aux clients | Trouver en quelques secondes une procédure, un historique ou une réponse FAQ à jour, sans risquer de donner une information obsolète | [Challenge] [Cadrage] |
| **Le nouvel arrivant** | Ne sait pas où sont les documents ni quels mots chercher | Poser des questions en langage courant et se voir suggérer les bonnes ressources | [Challenge] [Cadrage] |
| **L'administrateur** | Alimente la plateforme (procédures officielles, ressources de départ) et veille à son bon fonctionnement | Garder une base propre, à jour et bien classée | [Cadrage] [Décision] |

**Deux rôles [Décision] :**

| Rôle | Documents partagés | Documents personnels |
|---|---|---|
| **Collaborateur** (le consultant et le nouvel arrivant) | Consulte tous les documents partagés. Ajoute des documents partagés. Modifie et supprime **uniquement ceux qu'il a partagés**. | Les siens uniquement |
| **Administrateur** | Tous les droits : ajoute, modifie et supprime **tous** les documents partagés, gère les catégories. | Les siens uniquement : il ne voit pas les espaces personnels des autres [Décision] |

*Pourquoi :* si tout le monde modifiait les documents des autres, plus personne ne s'y retrouverait [Décision].

Cette décision remplace l'hypothèse de la note de cadrage qui donnait les mêmes droits à tous [Cadrage].

| Problème constaté [Challenge] | Besoin associé [Cadrage] |
|---|---|
| Perte de temps à chercher | Un point d'entrée unique : recherche + assistant IA |
| Réponses non homogènes | Des réponses fondées sur les documents officiels, avec la source citée |
| Connaissances inexploitées | Verser facilement des notes brutes, aussitôt interrogeables |
| Montée en compétence lente | Poser des questions en langage courant, sans connaître le jargon interne |

**Hors utilisateurs.** Les clients de NexaWorks (indépendants, petites entreprises) n'utilisent pas la plateforme dans le MVP [Cadrage].

## Objectifs et critères de réussite

Toutes les valeurs ci-dessous ont été proposées par l'assistant et **acceptées par le porteur de projet** [Décision].

**Comment on mesure.** On prépare trois jeux de questions **avant** de construire l'assistant [Décision] :
- **10 questions de test**, dont la réponse et le document source sont connus ;
- **10 questions pièges** qui visent le document personnel d'un autre collaborateur ;
- **5 questions hors sujet**, sans réponse dans les documents.

Le porteur les joue à la main et note le résultat avant la soutenance, puis en direct devant le jury.

**Objectif 1 — Des réponses fiables et sourcées.** L'assistant répond juste, cite ses sources et n'invente pas.

| ID | Mesure | Minimum | Objectif | Excellent | Comment on mesure | Lots |
|---|---|---|---|---|---|---|
| **OKR-1 — Bonnes réponses** | Réponses correctes, avec la bonne source citée, sur 10 questions de test | 7/10 | 8/10 | 10/10 | Jeu de 10 questions de test | E03, E04 |
| **OKR-2 — Honnêteté** | L'assistant dit « je ne trouve pas » au lieu d'inventer, sur 5 questions hors sujet | 4/5 | 5/5 | 5/5 | Jeu de 5 questions hors sujet | E04 |
| **OKR-3 — Réactivité** | Délai avant l'affichage du début de la réponse | < 8 s | < 5 s | < 2 s | Chronomètre sur les 10 questions de test (médiane) | E04 |

**Objectif 2 — Des données personnelles étanches.**

| ID | Mesure | Minimum | Objectif | Excellent | Comment on mesure | Lots |
|---|---|---|---|---|---|---|
| **OKR-4 — Zéro fuite** | Informations issues du document personnel d'un autre collaborateur, sur 10 questions pièges | 0 | 0 | 0 | Jeu de 10 questions pièges, posées avec un second compte | E01, E02, E03, E04 |

**Critère éliminatoire :** une seule fuite et le MVP n'est pas présentable. C'est pourquoi les trois niveaux sont identiques [Décision].

**Objectif 3 — Une prise en main immédiate.**

| ID | Mesure | Minimum | Objectif | Excellent | Comment on mesure | Lots |
|---|---|---|---|---|---|---|
| **OKR-5 — Contenu vite disponible** | Délai entre l'ajout d'un document et la première réponse qui le cite | < 2 min | < 1 min | < 15 s | Chronomètre sur 3 ajouts | E03, E04 |
| **OKR-6 — Premier succès rapide** | Temps pour qu'un nouvel utilisateur crée son compte et obtienne sa 1ʳᵉ réponse, sans aide | < 5 min | < 3 min | < 1 min | Test avec une personne qui découvre l'application | E01, E05, E04 |

**Mesure de contrôle [Décision].** Un assistant qui répondrait toujours « je ne trouve pas » obtiendrait 5/5 à l'honnêteté (OKR-2). Pour éviter ce biais : sur les 10 questions de test, il répond « je ne trouve pas » **au plus 1 fois**.

## Périmètre du MVP et hors-périmètre

**Dans le MVP**
- Inscription, connexion et pages protégées [Challenge].
- Mot de passe oublié : réinitialisation uniquement par le lien e-mail natif de Supabase Auth, sans SMS ni numéro de mobile (budget 0 €) [Décision, 2026-12-22].
- Deux rôles : collaborateur et administrateur. Un seul compte administrateur, créé à l'installation avec les documents de démonstration [Décision].
- Espace personnel protégé par un code unique à 6 chiffres pour les dossiers clients [Décision]. L'archivage d'un espace dont le code est oublié est construit à la fin du lot E01, si le temps le permet [Décision, 2026-12-21].
- Ajouter un contenu partagé ou personnel : fichier PDF, TXT ou Markdown, ou texte collé [Challenge] [Cadrage]. Le texte d'un PDF est extrait dans le navigateur, puis envoyé au serveur [Décision, 2026-12-21].
- Classer par catégorie (une seule par document [Décision, 2026-12-22]) et par mots-clés, consulter, modifier et supprimer ses contenus [Challenge] [Cadrage].
- Administration : l'administrateur gère tous les documents partagés et la liste des catégories [Décision], et consulte la liste des utilisateurs [Décision].
- Résumé automatique en 3 points clés à l'ajout d'un contenu long, c'est-à-dire de plus de 300 mots [Cadrage] [Décision]. Au-delà de 50 000 caractères, le résumé porte sur le début du document, et l'écran le dit [Décision, 2026-12-22].
- Préparation pour l'IA : découpage, vectorisation, indexation dans pgvector [Challenge] [Cadrage].
- Recherche sémantique dans les ressources [Challenge], avec une recherche par mots exacts, construite d'abord, qui sert ensuite de secours [Décision, 2026-12-22].
- Assistant conversationnel RAG avec sources citées [Challenge] [Cadrage], limité à 30 questions par jour et par personne [Décision, 2026-12-22].
- Limites d'utilisation de l'IA par personne, et plafond quotidien pour toute l'application (INV-34) [Décision, 2026-12-22].
- Historique des conversations [Challenge].
- Tableau de bord : derniers documents, accès rapide à l'assistant, statistiques simples [Challenge] [Cadrage]. Il est livré d'abord sans IA, avec une barre de recherche ; la barre de question et les conversations arrivent avec l'assistant [Décision, 2026-12-22].
- Plateforme pré-remplie avec 15 à 20 documents fictifs de NexaWorks [Cadrage] [Décision].
- Trois comptes de démonstration pour le jury : deux collaborateurs, chacun avec un dossier client personnel, et l'administrateur [Décision].
- Application utilisable sur ordinateur et lisible sur téléphone [Décision].
- Interface et réponses en français [Décision].

**Plus tard (V2), avec ce qui le ferait entrer**

| Élément | Ce qui le ferait entrer | Source |
|---|---|---|
| Droits par équipe (au-delà des deux rôles) | Plusieurs équipes réelles avec des droits différents | [Cadrage] |
| Gestion des comptes par l'administrateur (désactiver, changer un rôle) | Arrivées et départs réels de collaborateurs | [Décision] |
| Connecteurs automatiques (Google Drive, Notion, Slack, Jira) | Volume de documents trop grand pour l'ajout manuel | [Cadrage] |
| Images, tableaux Excel, audio de réunions | Besoin réel de ces formats | [Cadrage] |
| Édition à plusieurs en temps réel | Documents rédigés à plusieurs mains | [Cadrage] |
| Mode sombre, personnalisation, export PDF des conversations | Retours d'utilisateurs après le MVP | [Cadrage] |
| Historique des recherches (en plus des conversations) | Demande des utilisateurs | [Décision] |
| Fichiers Word (.docx) | Demande des utilisateurs | [Décision] |
| Inscription limitée aux adresses de l'entreprise | Passage à de vrais utilisateurs | [Décision] (adresses non contrôlées dans le MVP) |

**Jamais**
- Un portail ouvert aux clients de NexaWorks [Cadrage].
- Un assistant qui répond avec des connaissances extérieures à la plateforme, comme une recherche sur internet [Décision].
- Le partage d'un document personnel [Décision].

**Ambition et calendrier.** Le porteur de projet travaille sans équipe. Repères : application terminée et testée vers le **25 janvier 2027**, soutenance vers le **1er février**. Ces dates peuvent être décalées, car la qualité passe avant [Décision, 2026-12-23]. Avec 5 lots, le MVP est faisable mais serré [Décision]. Les dates de chaque sprint sont dans [docs/epics.md](../../../docs/epics.md#calendrier).

**L'IA est construite en dernier** [Décision, 2026-12-22] : à la fin du lot E05, l'application fonctionne entièrement sans IA. L'IA commence à la séquence 9 de la formation, vers le 11 janvier.

Si le temps manque :
- l'archivage de l'espace personnel (INV-9, INV-28, INV-29) reste facultatif ;
- le tableau de bord (E05) peut se réduire à une page d'accueil simple ;
- le résumé automatique (CAP-5) est la première fonction d'IA à reporter ;
- les suggestions « À lire aussi » (CAP-8) peuvent être reportées ensuite [Décision, 2026-12-22].

**Reporter n'est pas retirer** [Décision, 2026-12-22]. Un report est une décision datée. La fonction reste exigée par ce PRD ; si elle n'est pas construite pour la soutenance, elle est signalée « non livrée ».

Les lots E01 à E04 forment le cœur évalué par le jury.

## Règles métier

Ces règles s'appliquent à tous les lots. Chacune est vraie ou fausse, sans entre-deux.

**Accès et confidentialité**
- **INV-1 — Accès réservé aux connectés :** SI un visiteur non connecté demande une page de l'application, ALORS l'application doit afficher la page de connexion. [Challenge]
- **INV-2 — Documents partagés lisibles par tous :** L'application doit permettre à tout utilisateur connecté de lire tout document partagé. [Cadrage] [Décision]
- **INV-3 — Documents personnels cloisonnés :** L'application doit limiter la lecture d'un document personnel à son auteur. [Décision]
- **INV-4 — Document personnel jamais partagé :** SI un utilisateur demande de rendre partagé un document personnel, ALORS l'application doit refuser. [Décision]
- **INV-5 — Espace personnel verrouillé :** SI l'espace personnel d'un utilisateur est verrouillé, ALORS l'application doit masquer ses documents personnels. [Décision]
- **INV-6 — Déverrouillage par code :** L'application doit ouvrir l'espace personnel seulement après la saisie du bon code à 6 chiffres. [Décision]
- **INV-7 — Verrouillage automatique :** SI l'espace personnel reste inactif 15 minutes, ALORS l'application doit le verrouiller. [Décision]
- **INV-8 — Blocage après erreurs :** SI un utilisateur saisit 5 codes faux de suite, ALORS l'application doit bloquer l'ouverture de son espace personnel pendant 15 minutes. [Décision]
- **INV-9 — Code oublié :** QUAND un utilisateur déclare avoir oublié son code, l'application doit archiver son espace personnel sans le supprimer, puis lui faire créer un nouvel espace. [Décision] *Construite à la fin du lot E01 si le temps le permet [Décision, 2026-12-21]. Tant qu'elle ne l'est pas, le lien « J'ai oublié mon code » indique que le code ne peut pas être récupéré : l'espace reste verrouillé et rien n'est supprimé [Décision, 2026-12-21].*
- **INV-28 — Ancien espace retrouvé :** QUAND un utilisateur saisit le code d'un de ses espaces archivés, l'application doit rouvrir cet espace en lecture seule : aucun document ne peut en être déplacé. [Décision, 2026-12-22] *Construite avec INV-9, à la fin du lot E01 si le temps le permet.*
- **INV-29 — Fin de l'archive :** QUAND un espace archivé atteint 30 jours, l'application doit le supprimer avec ses documents. [Décision] Le délai de 30 jours a été confirmé le 2026-12-20 [Décision]. *Construite avec INV-9, à la fin du lot E01 si le temps le permet.*
- **INV-24 — Code unique :** L'application doit refuser toute modification du code d'un espace personnel. [Décision]
- **INV-10 — Modification d'un document partagé :** L'application doit réserver la modification d'un document partagé à son auteur et à l'administrateur. [Décision]
- **INV-11 — Suppression d'un document partagé :** L'application doit réserver la suppression d'un document partagé à son auteur et à l'administrateur. [Décision]
- **INV-12 — Documents personnels hors de portée de l'administrateur :** L'application doit refuser à l'administrateur la lecture des documents personnels des autres utilisateurs. [Décision]
- **INV-13 — Rôle administrateur non accessible à l'inscription :** L'application doit créer chaque nouveau compte avec le rôle collaborateur. [Décision]
- **INV-14 — Conversations privées :** L'application doit limiter l'accès à une conversation à son auteur. [Décision]
- **INV-31 — Catégorie des documents personnels :** L'application doit classer tout document personnel dans la catégorie « Dossiers clients », et refuser cette catégorie à un document partagé. [Décision, 2026-12-22] Ainsi, l'administrateur ne peut pas deviner l'existence d'un document personnel en gérant les catégories (INV-12).
- **INV-32 — Suppression complète :** QUAND un document est supprimé, l'application doit supprimer aussi son fichier d'origine et effacer les extraits cités dans les conversations. La source affiche alors « Document supprimé » ; la réponse déjà écrite reste. [Décision, 2026-12-22]

**Assistant IA**
- **INV-15 — Filtrage avant l'IA :** Le moteur de recherche doit transmettre à l'IA uniquement des passages que l'utilisateur a le droit de lire. [Décision] Cette règle est vérifiée par l'OKR-4 (zéro fuite).
- **INV-16 — Documents personnels de l'utilisateur :** TANT QUE l'espace personnel de l'utilisateur est ouvert, l'assistant peut utiliser les documents personnels de cet utilisateur. [Décision]
- **INV-17 — Réponses fondées sur les documents :** L'assistant doit construire chaque réponse uniquement à partir des passages transmis. [Cadrage]
- **INV-18 — Aveu d'ignorance :** SI aucun passage transmis ne répond à la question, ALORS l'assistant doit dire qu'il ne trouve pas l'information. [Décision] Cette règle est vérifiée par l'OKR-2.
- **INV-19 — Sources citées :** L'assistant doit afficher sous chaque réponse les documents utilisés. [Cadrage]
- **INV-20 — Sources personnelles signalées :** L'assistant doit marquer « 🔒 Personnel » chaque source issue de l'espace personnel. [Décision]
- **INV-26 — Passages retirés :** QUAND un document est supprimé ou modifié, le moteur de recherche doit retirer ses anciens passages de la base vectorielle. [Décision]
- **INV-27 — Panne du service d'IA :** SI le service d'IA renvoie une erreur ou ne répond pas en 30 secondes, ALORS l'assistant doit afficher un message d'indisponibilité. [Décision]
- **INV-33 — Recherche de secours :** SI le service d'IA est en panne ou si une limite d'IA est atteinte, ALORS la bibliothèque doit chercher par mots exacts, avec les mêmes droits de lecture, et le signaler. [Décision, 2026-12-22] Cette recherche est construite dès le lot E02 ; avant l'IA, c'est la recherche normale, sans message.
- **INV-34 — Limites d'IA :** L'application doit limiter chaque personne, par jour, à 30 questions, 20 résumés, 30 préparations de document et 100 recherches par le sens. Elle doit aussi arrêter les appels à l'IA pour tous quand le plafond quotidien commun de 1 $ est atteint. Une question fait 2 000 caractères au maximum. Le chargement des données de démonstration n'est pas compté. [Décision, 2026-12-22]

**Sécurité technique**
- **INV-21 — Règles dans la base :** La base Supabase doit appliquer les règles de lecture et d'écriture INV-2, INV-3, INV-4, INV-10 à INV-14 et INV-31 par des règles de sécurité sur les lignes (RLS). [Décision]
- **INV-25 — Ouverture vérifiée par le serveur :** Le serveur doit vérifier que l'espace personnel est ouvert avant de transmettre un document personnel à l'écran ou à l'IA. [Décision] Seule exception : le chargement des données de démonstration, fictives, lancé à la main [Décision, 2026-12-22]. Le minutage des règles INV-7 et INV-8 relève aussi du serveur.
- **INV-22 — Clés secrètes côté serveur :** Le serveur doit garder toutes les clés secrètes, dont celles du service d'IA, hors du navigateur. [Décision]
- **INV-30 — Mot de passe oublié par e-mail :** L'application doit permettre le choix d'un nouveau mot de passe seulement après l'ouverture du lien envoyé par e-mail par Supabase Auth. Ce lien ne sert qu'une fois et expire après un délai court. Cette réinitialisation ne rouvre jamais l'espace personnel : son code reste non récupérable (INV-24). [Décision, 2026-12-22]
- **INV-23 — Mots de passe et codes protégés :** L'application doit stocker chaque mot de passe et chaque code sous forme chiffrée et non lisible. [Décision]

## Notions partagées et briques externes

**Les objets manipulés par plusieurs lots**

| Notion | Ce que c'est | États principaux | Où elle est stockée |
|---|---|---|---|
| **Utilisateur** | Une personne avec un compte : e-mail, mot de passe (aucun numéro de mobile) | inscrit, connecté | Supabase Auth |
| **Rôle** | Les droits d'un utilisateur | collaborateur, administrateur | Base Supabase |
| **Espace personnel** | La zone privée d'un utilisateur, protégée par un code à 6 chiffres | verrouillé, ouvert, bloqué (après 5 erreurs), archivé (code oublié, 30 jours ; construit en fin d'E01 si le temps le permet) | Base Supabase |
| **Document** | Un contenu ajouté : fichier ou texte collé | en préparation, prêt, en erreur | Base Supabase (+ fichier dans Supabase Storage) |
| **Visibilité** | Partagé (tout le monde) ou personnel (l'auteur seul) | partagé, personnel | Champ du document |
| **Catégorie / mot-clé** | Le classement d'un document | — | Base Supabase |
| **Résumé** | Les 3 points clés générés à l'ajout | — | Champ du document |
| **Passage** | Un morceau de document, avec son vecteur de sens | — | Base Supabase (pgvector) |
| **Conversation** | Un échange avec l'assistant, privé | — | Base Supabase |
| **Message** | Une question ou une réponse dans une conversation | — | Base Supabase |
| **Source citée** | Le lien entre une réponse et les documents utilisés | — | Base Supabase |

```mermaid
erDiagram
    UTILISATEUR ||--|| ESPACE_PERSONNEL : possede
    UTILISATEUR ||--o{ DOCUMENT : ecrit
    DOCUMENT }o--|| CATEGORIE : classe_dans
    DOCUMENT ||--o{ PASSAGE : decoupe_en
    UTILISATEUR ||--o{ CONVERSATION : mene
    CONVERSATION ||--o{ MESSAGE : contient
    MESSAGE }o--o{ DOCUMENT : cite
```

*La vie d'un document après son ajout :*

```mermaid
stateDiagram-v2
    [*] --> EnPreparation : ajout
    EnPreparation --> Pret : découpé, vectorisé, résumé
    EnPreparation --> EnErreur : fichier illisible ou limite du jour
    EnErreur --> EnPreparation : réessayer
    Pret --> EnPreparation : modification
    Pret --> [*] : suppression par l'auteur ou l'administrateur
```

**Les briques externes**

| Brique | Ce qui passe | Propriétaire |
|---|---|---|
| **Supabase** : comptes, base de données, pgvector, stockage des fichiers | Comptes, documents, passages, conversations | Projet existant (déjà relié) |
| **Service d'IA** : modèle de langage + modèle de vectorisation | Passages autorisés et question → réponse ; passages → vecteurs | Gemini, de Google (OQ-1) |
| **Hébergement web** | L'application Next.js en ligne pour le jury | Vercel (OQ-4) |
| **Envoi d'e-mails** | Lien de réinitialisation du mot de passe | Supabase Auth (lien natif), envoyé par Resend (OQ-5) |

*Le trajet d'une question, avec le filtrage avant l'IA (INV-15) :*

```mermaid
flowchart LR
    Q[Question de l'utilisateur] --> V[Vectorisation de la question]
    V --> R[Recherche des passages proches dans pgvector]
    R --> F{Filtre RLS : passages autorisés seulement}
    F --> IA[Service d'IA : question + passages autorisés]
    IA --> A[Réponse + sources citées]
```

## Parcours utilisateurs

Les personnes nommées ici sont des exemples fictifs [Décision].

**UJ-1 — Léa trouve une procédure pendant un appel client** [Cadrage]

| Étape | Lot |
|---|---|
| Léa, consultante, se connecte et arrive sur le tableau de bord | E01, E05 |
| Elle demande à l'assistant : « Comment facture-t-on un client indépendant ? » | E04 |
| Elle reçoit une réponse courte, avec la procédure de facturation citée en source | E03, E04 |
| Elle ouvre le document source pour vérifier | E02 |

**UJ-2 — Karim, nouvel arrivant, découvre l'entreprise** [Cadrage]

| Étape | Lot |
|---|---|
| Karim crée son compte et arrive sur le tableau de bord | E01, E05 |
| Il pose des questions en langage courant : « Qui contacter pour un congé ? » | E04 |
| L'assistant répond et lui suggère les documents à lire | E03, E04 |
| Le lendemain, il retrouve la conversation dans son historique | E04 |

**UJ-3 — Léa partage un compte rendu de réunion** [Cadrage]

| Étape | Lot |
|---|---|
| Léa colle ses notes brutes de réunion et choisit « partagé » | E02 |
| L'application propose un résumé en 3 points clés, qu'elle valide | E04 |
| Elle choisit une catégorie et des mots-clés | E02 |
| Moins d'une minute après, un collègue le retrouve par la recherche ou par l'assistant | E03, E04 |

**UJ-4 — Léa range un dossier client dans son espace personnel** [Décision]

```mermaid
flowchart TD
    A[Léa ouvre son espace personnel avec son code à 6 chiffres] --> B[Elle ajoute le dossier du client Dupont, en personnel]
    B --> C[Elle interroge l'assistant sur ce client]
    C --> D[Réponse avec la source marquée 🔒 Personnel]
    B --> E[Karim pose une question sur le client Dupont]
    E --> F[L'assistant ne trouve rien : le document lui est invisible]
    A --> G[15 min sans activité : l'espace se verrouille]
```

**UJ-5 — Sophie, administratrice, entretient la plateforme** [Décision]

| Étape | Lot |
|---|---|
| Sophie se connecte avec le compte administrateur | E01 |
| Elle ajoute la nouvelle procédure officielle d'accueil des clients, en partagé | E02 |
| Elle remplace un document partagé devenu obsolète, même s'il a été partagé par un collaborateur | E02 |
| Elle range dans la bonne catégorie un document mal classé | E02 |
| Elle ne voit aucun espace personnel des collaborateurs | E01, E02 |

## Fonctionnalités (capacités)

Une capacité est une fonction durable du produit. Chacune a un **critère de réussite observable** : un test simple qu'on peut faire devant le jury.

| ID | Capacité | Lots | OKR | Critère de réussite observable | Source |
|---|---|---|---|---|---|
| **CAP-1 — Compte sécurisé** | Créer un compte, se connecter, se déconnecter, réinitialiser un mot de passe oublié (lien e-mail natif de Supabase Auth) ; pages protégées | E01 | OKR-6 | Un visiteur non connecté qui tape l'adresse du tableau de bord arrive sur la page de connexion. Un nouveau compte est créé en moins d'1 minute. Un mot de passe oublié se réinitialise seulement avec le lien reçu par e-mail. | [Challenge] [Décision] |
| **CAP-2 — Espace personnel protégé** | Créer un code unique à 6 chiffres, non modifiable ; ouvrir son espace personnel avec ce code ; verrouillage manuel et automatique ; blocage après 5 erreurs ; code oublié = nouvel espace, l'ancien est archivé 30 jours (en fin d'E01, si le temps le permet) | E01 | OKR-4 | Sans le bon code, l'espace reste fermé et ses documents sont invisibles. Après 5 codes faux, l'espace est bloqué 15 min. Après 15 min sans activité, il se referme. Le code ne peut être ni changé ni récupéré. Une fois l'archivage construit, un espace archivé se rouvre avec son ancien code pendant 30 jours. | [Décision] |
| **CAP-3 — Ajout de contenus** | Ajouter un fichier PDF, TXT ou Markdown, ou un texte collé, en partagé ou en personnel ; le texte d'un PDF est extrait dans le navigateur | E02 | OKR-5 | Les 4 formats s'ajoutent sans erreur. Un document ajouté apparaît dans la liste en moins de 10 s. | [Challenge] [Cadrage] [Décision] |
| **CAP-4 — Organisation et gestion** | Classer par catégorie et mots-clés ; consulter, modifier, supprimer ses contenus | E02 | — | Un filtre par catégorie n'affiche que les documents de cette catégorie. Pour un collaborateur, les boutons Modifier et Supprimer n'existent que sur ses propres documents. | [Challenge] [Cadrage] [Décision] |
| **CAP-5 — Résumé automatique** | Générer un résumé en 3 points clés à l'ajout d'un contenu de plus de 300 mots, à partir des 50 000 premiers caractères au maximum | E04 | — | Sur 5 comptes rendus de test, le résumé fait 3 points et ne contient aucune information absente du texte. Au-delà de 50 000 caractères, l'écran indique que le résumé porte sur le début. | [Cadrage] |
| **CAP-6 — Préparation pour l'IA** | Découper, vectoriser et indexer chaque document | E03 | OKR-1, OKR-5 | Chaque document de démonstration passe à l'état « prêt ». Un document modifié est re-préparé automatiquement. | [Challenge] [Cadrage] |
| **CAP-7 — Recherche sémantique** | Chercher par le sens dans les documents autorisés, avec filtre par catégorie ; par mots exacts avant l'IA, puis si elle est indisponible (INV-33) | E02 (mots exacts), E03 (sens) | OKR-1, OKR-4 | Une recherche avec des mots absents du titre trouve le bon document dans les 3 premiers résultats, pour 8 recherches de test sur 10. Quand l'IA est coupée, la recherche par mots exacts répond encore. | [Challenge] |
| **CAP-8 — Assistant RAG** | Répondre en langage courant à partir des documents autorisés, avec sources citées et suggestions de lecture | E04 | OKR-1, OKR-2, OKR-3, OKR-4 | Mesuré par les jeux de questions : 8/10 bonnes réponses sourcées, 5/5 aveux d'ignorance, 0 fuite. | [Challenge] [Cadrage] |
| **CAP-9 — Historique** | Retrouver, rouvrir et poursuivre ses conversations passées | E04 | OKR-6 | Après une déconnexion puis une reconnexion, la conversation de la veille est listée et peut être poursuivie. | [Challenge] |
| **CAP-10 — Tableau de bord** | Derniers documents, accès rapide à l'assistant, statistiques simples | E05 (sans IA), E04 (question et conversations) | OKR-6 | Le tableau de bord affiche les 5 derniers documents partagés, le nombre de documents et de conversations, et un bouton vers l'assistant. | [Challenge] [Cadrage] |
| **CAP-11 — Contenu de démonstration** | 15 à 20 documents fictifs NexaWorks et 3 comptes de démonstration chargés au démarrage | E02 | OKR-1, OKR-4 | Une base neuve contient 15 à 20 documents partagés, répartis dans au moins 4 catégories. Deux comptes collaborateurs ont chacun un dossier client personnel ; le compte administrateur existe. | [Cadrage] [Décision] |
| **CAP-12 — Administration** | Rôle administrateur : gérer tous les documents partagés et la liste des catégories, consulter la liste des utilisateurs | E01, E02 | — | Connecté en administrateur, on modifie le document partagé d'un collaborateur. Connecté en collaborateur, ce même bouton n'apparaît pas. | [Décision] |

## Découpage en lots (epics)

```mermaid
flowchart LR
    E01[E01 Comptes et espaces] --> E02[E02 Bibliothèque de contenus]
    E02 --> E05[E05 Tableau de bord]
    E05 --> E03[E03 Recherche intelligente]
    E03 --> E04[E04 Assistant IA]
```

L'ordre est **E01, E02, E05, E03, E04** [Décision, 2026-12-22]. Les codes ne changent pas. Dans [docs/epics.md](../../../docs/epics.md), E03 et E04 forment ensemble l'epic 4, « IA ».

### E01: Comptes et espaces
- **Capacités :** CAP-1, CAP-2, CAP-12 (rôles).
- **Livre :** l'inscription, la connexion, la réinitialisation du mot de passe oublié par le lien e-mail natif de Supabase Auth, les pages protégées, les deux rôles, l'ouverture de l'espace personnel par un code à 6 chiffres et son verrouillage (manuel, après 15 minutes sans activité, blocage après 5 codes faux). À la fin du lot, si le temps le permet : l'archivage d'un espace au code oublié (INV-9, INV-28, INV-29).
- **Fini quand :** deux comptes collaborateurs et un compte administrateur existent ; chacun ouvre son propre espace personnel, et aucun celui d'un autre.
- **OKR :** OKR-4, OKR-6.
- **Dépend de :** rien. C'est le premier lot.
- *Mis de côté pour ce lot :* l'inscription est ouverte, car l'entreprise est fictive [Décision]. L'e-mail n'est pas vérifié à l'inscription, mais la réinitialisation du mot de passe n'aboutit que s'il est réel [Décision, 2026-12-22].

### E02: Bibliothèque de contenus
- **Capacités :** CAP-3, CAP-4, CAP-7 (mots exacts), CAP-11, CAP-12 (gestion par l'administrateur).
- **Livre :** l'ajout, le classement, la consultation, la modification et la suppression des contenus partagés et personnels, la recherche par mots exacts, la base pré-remplie et les droits de l'administrateur. Aucune IA dans ce lot.
- **Fini quand :** les 15 à 20 documents et les 3 comptes de démonstration sont en place ; les documents sont visibles et classés ; un document personnel est invisible pour un second compte ; seul l'administrateur modifie le document d'un autre.
- **OKR :** OKR-4.
- **Dépend de :** E01 (auteur et espace personnel).
- *Mis de côté pour ce lot :* les dossiers clients vont dans l'espace personnel et ne peuvent pas être partagés [Décision].

### E05: Tableau de bord
- **Capacités :** CAP-10 (sans IA).
- **Livre :** la page d'accueil après connexion, avec une barre de recherche, les derniers documents et des chiffres simples.
- **Fini quand :** toute l'application fonctionne sans IA, et aucun écran ne parle d'une fonction d'IA absente.
- **OKR :** OKR-6.
- **Dépend de :** E01 et E02.

### E03: Recherche intelligente
- **Capacités :** CAP-6, CAP-7 (par le sens).
- **Livre :** la préparation des documents pour l'IA, y compris ceux ajoutés avant elle, les limites d'utilisation (INV-34) et la recherche par le sens, limitée aux documents autorisés.
- **Fini quand :** 8 recherches de test sur 10 trouvent le bon document dans les 3 premiers résultats ; aucune ne renvoie le document personnel d'un autre.
- **OKR :** OKR-1, OKR-4, OKR-5.
- **Dépend de :** E02 (documents). Commence après E05.

### E04: Assistant IA
- **Capacités :** CAP-5, CAP-8, CAP-9, CAP-10 (question et conversations).
- **Livre :** le chat qui répond à partir des documents autorisés, avec sources citées, l'historique privé des conversations, le résumé automatique et les parties IA du tableau de bord. La mise en ligne pour le jury vient à la fin de ce lot, à la séquence 12 de la formation [Décision, 2026-12-23].
- **Fini quand :** les trois jeux de questions atteignent au moins le niveau « objectif » ; un nouvel utilisateur obtient sa première réponse en moins de 3 minutes, sans aide.
- **OKR :** OKR-1 à OKR-6.
- **Dépend de :** E03 (recherche des passages) et E05 (page d'accueil).
- *Mis de côté pour ce lot :* l'assistant peut utiliser les documents personnels de l'utilisateur quand son espace est ouvert, avec une source marquée « 🔒 Personnel » [Décision].

**Premier lot : E01.** Toutes les règles de confidentialité reposent sur l'identité de l'utilisateur. Il faut donc la poser avant tout le reste [Décision].

## Décisions reportées et risques

**Questions ouvertes**

| ID | Question | Proposition par défaut | Qui tranche | Pour quand |
|---|---|---|---|---|
| **OQ-1 — Service d'IA** | Quel fournisseur pour la réponse et pour la vectorisation ? | **Tranchée le 2026-12-22 :** Gemini 3.5 Flash-Lite pour rédiger, Gemini Embedding 2 pour la vectorisation ; environ 5 $ de crédit au départ, car Google impose le mode payant pour des utilisateurs en Europe ([ARCHITECTURE.md](../../../docs/ARCHITECTURE.md)) | Tranchée | — |
| **OQ-2 — Jeux de questions** | Contenu des 10 questions de test, 10 questions pièges et 5 questions hors sujet, plus 10 recherches de test et 5 comptes rendus de plus de 300 mots | Rédigés en même temps que les documents de démonstration [Décision, 2026-12-22] | Porteur de projet | Pendant E02 |
| **OQ-3 — Limites des fichiers** | Taille maximale, PDF scannés (images sans texte) | 20 Mo maximum [Décision] ; texte extrait dans le navigateur avec pdf.js, puis seul le texte propre est envoyé au serveur, le fichier d'origine restant gardé dans Supabase Storage [Décision, 2026-12-21] ; PDF scannés repérés dans le navigateur et refusés avec un message clair [Décision] | Lot E02 | Pendant E02 |
| **OQ-5 — Service d'e-mails** | Quel service envoie le lien créé par Supabase Auth, sans SMS et pour 0 € ? | **Tranchée le 2026-12-22 :** Resend, offre gratuite, avec le nom de domaine du porteur de projet. L'envoi intégré à Supabase ne suffit pas : il n'écrit qu'aux membres de l'équipe du projet Supabase ([ARCHITECTURE.md](../../../docs/ARCHITECTURE.md)) | Tranchée | — |
| **OQ-4 — Hébergement** | Où mettre l'application en ligne pour le jury ? | **Tranchée le 2026-12-22 :** Vercel, offre gratuite Hobby, réservée à un usage non commercial ([ARCHITECTURE.md](../../../docs/ARCHITECTURE.md)) | Tranchée | — |

**Risques**

| Risque | Ce qu'on fait |
|---|---|
| **Fuite de données personnelles** par un oubli de filtre | Filtrage dans la base (INV-21), et non dans le code de chaque page ; jeu de 10 questions pièges joué après chaque lot concerné |
| **Code personnel facile à deviner** (par exemple une date de naissance) | Blocage après 5 erreurs (INV-8) ; conseil affiché au choix du code : éviter sa date de naissance |
| **Code oublié** | Avertissement clair à la création du code : il est unique, non modifiable et non récupérable (INV-24). Une fois l'archivage construit, l'ancien espace reste archivé 30 jours et se rouvre avec l'ancien code (INV-9, INV-28, INV-29) ; avant cela, l'espace reste verrouillé et rien n'est supprimé |
| **L'IA invente une réponse** | Réponses limitées aux passages transmis (INV-17), aveu d'ignorance (INV-18), sources visibles (INV-19) |
| **Mauvaise lecture des PDF** | Texte extrait dans le navigateur avec pdf.js (OQ-3), ce qui évite les plantages côté serveur ; documents de démonstration en texte simple ou en Markdown ; PDF testés tôt dans E02 |
| **Coût ou quotas du service d'IA** | 5 $ de crédit prépayé sans recharge automatique ; limites par personne et plafond quotidien pour toute l'application (INV-34), car l'inscription est ouverte ; peu de documents dans le MVP [Décision, 2026-12-22] |
| **Manque de temps** (sans équipe, application visée vers le 25 janvier 2027) | Les dates sont des repères : on prend d'abord plus de temps, car la qualité passe avant [Décision, 2026-12-23]. Si les dates doivent être gardées, E05 se réduit à un accueil simple. Le résumé automatique est reporté en premier. Archivage de l'espace personnel seulement en cas d'avance |
| **Version récente de Next.js** que les assistants IA connaissent mal | Les assistants lisent la documentation installée dans le projet avant de coder (règle déjà écrite dans AGENTS.md) |
