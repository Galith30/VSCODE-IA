---
name: NexaMind AI — version B
status: draft
updated: 2026-12-21
sources:
  - "Texte fourni par le porteur de projet, 2026-12-21"
  - ../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md
---

# NexaMind AI — Expérience utilisateur, version B (EXPERIENCE1.md)

> **À quoi sert ce document :** c'est une **deuxième proposition** d'expérience utilisateur, à comparer avec la version A ([EXPERIENCE.md](EXPERIENCE.md)), pour choisir celle qui sera gardée. Elle va avec [DESIGN1.md](DESIGN1.md) et les [maquettes de la version B](maquettes-b/index.html).
> **D'où vient le contenu :** les parties 1 à 3 reprennent fidèlement le texte fourni par le porteur de projet le 2026-12-21 ; seules les fautes de frappe sont corrigées. La partie 4 liste les écarts avec le PRD v1.7 et avec la version A, **sans les corriger dans le texte**.

## Mots utiles

| Mot | Sens simple |
|---|---|
| **Drawer** (volet latéral) | Un panneau qui glisse depuis le bord de l'écran, par-dessus la page, et se ferme sans quitter la page. |
| **PinCodeModal** | La fenêtre qui s'ouvre par-dessus la page pour saisir le code à 6 chiffres. |
| **Sidebar** (barre latérale) | Une colonne fixe sur le côté de l'écran, qui contient un menu ou des raccourcis. |
| **KPI** | Un chiffre clé affiché pour suivre l'activité (par exemple le nombre de documents). |
| **Squelette** (`animate-pulse`) | Des blocs gris qui clignotent doucement à la place du contenu, pendant le chargement. |
| **Empty / Loading / Error / Populated** | Les 4 états d'un écran : vide, chargement, erreur, complet. |
| **RAG** | La méthode où l'IA lit d'abord les passages autorisés, puis répond seulement à partir d'eux. |

## 1. Parcours clés

### Parcours 1 : Trouver une réponse sourcée rapidement (UJ-1, UJ-2)

1. L'utilisateur se connecte et arrive sur le **Tableau de bord**.
2. Il saisit une question dans la barre d'accès rapide (ou clique sur une suggestion) → redirection immédiate vers l'**Assistant IA** avec envoi de la question.
3. L'IA affiche un état de recherche (*« Analyse des documents autorisés… »*), puis génère une réponse structurée en moins de 5 secondes (OKR-3).
4. Sous la réponse s'affichent les **Sources citées** (INV-19) et des **Suggestions de lecture** (CAP-8).
5. L'utilisateur clique sur une source → un **volet latéral (Drawer)** s'ouvre avec le résumé en 3 points et le texte intégral pour vérification.

### Parcours 2 : Ajouter et vectoriser un contenu (UJ-3)

1. Depuis la **Bibliothèque**, l'utilisateur clique sur `+ Ajouter un document`.
2. Il choisit la visibilité (`Partagé` ou `Personnel` — option Personnel active uniquement si l'espace est déverrouillé), la catégorie, et importe un fichier (PDF, TXT, MD) ou colle du texte brut.
3. Si le texte dépasse 300 mots, l'application génère et affiche un **résumé automatique en 3 points clés** (CAP-5) avant ou juste après validation.
4. Le document apparaît dans la liste avec le badge `En préparation` puis passe à `Prêt` en moins de 15 secondes (OKR-5).

### Parcours 3 : Gérer un dossier client confidentiel (UJ-4)

1. L'utilisateur clique sur l'onglet `🔒 Mon espace personnel` (ou sur le widget de la sidebar).
2. La **PinCodeModal** s'affiche. L'utilisateur saisit son code à 6 chiffres (INV-6).
3. L'espace s'ouvre : les documents personnels deviennent visibles et l'en-tête du chat IA indique désormais : *« Périmètre actif : Documents partagés + 🔒 Mon espace personnel »*.
4. Si l'utilisateur pose une question sur un dossier client, la source utilisée porte obligatoirement le marqueur `🔒 Personnel` (INV-20).
5. Après 15 minutes d'inactivité (INV-7) ou au clic sur « Verrouiller », l'espace se referme et les documents redeviennent invisibles.

## 2. Contenu des 3 écrans clés

### Écran A : Tableau de bord (CAP-10)

- **En-tête :** salutation personnalisée (*« Bonjour [Prénom] »*) + badge de rôle (`Collaborateur` ou `Administrateur`).
- **Bloc principal :** champ de saisie directe *« Posez une question à NexaMind AI… »* + 3 questions suggérées cliquables.
- **Cartes statistiques (3 KPI) :** nombre de documents partagés, nombre de conversations, statut de l'espace personnel.
- **Liste inférieure :** les **5 derniers documents partagés** ajoutés (titre, catégorie, résumé court, date).

### Écran B : Bibliothèque et espace personnel (CAP-2 à CAP-7)

- **Onglets principaux :** `🌐 Documents partagés` | `🔒 Mon espace personnel`.
- **Barre de filtres :** champ de recherche sémantique (CAP-7) + sélecteur de catégorie + bouton `+ Ajouter un document`.
- **Liste des documents :** titre, catégorie, auteur, date, pastille d'état (`Prêt`, `En préparation`, `Erreur`), boutons `Modifier` et `Supprimer` (visibles uniquement pour l'auteur du document, ou pour l'administrateur sur les documents partagés — INV-10, INV-11).
- **Drawer de lecture :** résumé IA en 3 points encadré en haut + contenu complet en dessous.

### Écran C : Assistant IA RAG (CAP-8, CAP-9)

- **Colonne Historique (à gauche du chat) :** bouton `+ Nouvelle conversation` + liste chronologique des conversations privées de l'utilisateur (INV-14).
- **Zone de chat (au centre) :**
  - Bandeau de périmètre en haut (*« Interroge : Partagés uniquement »* ou *« Partagés + 🔒 Espace personnel »*).
  - Messages de l'utilisateur et réponses de l'assistant.
  - Bloc **Sources citées** cliquables sous chaque réponse.
  - Encart **Aveu d'ignorance** (INV-18) lorsque le RAG ne trouve aucun passage pertinent : *« Je ne trouve pas cette information dans les documents auxquels vous avez accès. »*

## 3. Matrice des états obligatoires (sur chaque vue)

- **État vide (`Empty`) :**
  - Bibliothèque ou espace personnel vide : illustration sobre + texte explicatif + bouton `+ Ajouter votre premier document`.
  - Nouvelle conversation : écran d'accueil centré avec 4 exemples de questions métier NexaWorks.
- **État chargement (`Loading`) :**
  - Listes de documents : 4 cartes squelettes animées (`animate-pulse`).
  - Réponse IA : indicateur de progression *« Recherche dans les passages autorisés… »*.
- **État erreur (`Error`) :**
  - Fichier PDF scanné ou illisible (OQ-3) : alerte rouge *« Ce PDF est illisible (image scannée). Veuillez fournir un PDF contenant du texte sélectionnable ou un fichier Markdown. »*
  - Code erroné (INV-8) : message rouge indiquant le nombre d'essais restants ; après 5 échecs, écran verrouillé pendant 15 minutes avec compte à rebours.
  - Panne du service d'IA de plus de 30 s (INV-27) : message *« Le service d'IA ne répond pas. Vous pouvez continuer à consulter et rechercher vos documents dans la Bibliothèque. »*
- **État complet (`Populated`) :**
  - Affichage fluide, avec un défilement indépendant de la zone de chat et de la barre latérale.

## 4. Écarts à connaître avant de choisir

Ces points ne sont **pas** corrigés dans les parties 1 à 3. Si la version B est choisie, il faudra les trancher.

| # | Point | Ce que dit la version B | Ce que disent le PRD v1.7 ou la version A |
|---|---|---|---|
| E1 | **Menu de navigation** | Parle d'un « widget de la sidebar » et d'une « barre latérale » ; ne décrit pas le menu général. | Choix de l'atelier UX : menu **en haut** sur ordinateur, menu ☰ à droite sur téléphone. Le 2026-12-21, le porteur de projet a précisé qu'il avait compris « menu de la page » quand la barre latérale lui avait été proposée : la barre latérale à gauche redevient possible. Les maquettes B la montrent, avec le ☰ à droite sur téléphone. |
| E2 | **Délai « Prêt »** | Moins de 15 secondes (OKR-5). | OKR-5 vise **moins d'1 minute** ; 15 s est le niveau « excellent ». CAP-3 demande que le document apparaisse dans la liste en moins de 10 s. |
| E3 | **Option « Personnel » à l'ajout** | Inactive tant que l'espace est verrouillé. | Version A : choisir « Personnel » ouvre la fenêtre du code, sans quitter le formulaire. |
| E4 | **Résumé automatique** | Affiché « avant ou juste après validation » (non tranché). | Version A : proposé **avant** l'ajout, modifiable, à valider (CAP-5). |
| E5 | **Lecture d'un document** | Dans un volet latéral (Drawer). | Version A : une page Document complète (fil d'Ariane, modifier, supprimer, « Demander à l'assistant »). |
| E6 | **Blocage après 5 codes faux** | Compte à rebours. | Version A : « bloqué jusqu'à {heure} », lien « Code oublié ? » toujours disponible. Les deux respectent INV-8. |
| E7 | **Lecture des PDF dans le navigateur** (décision du 2026-12-21) | Absente : seul le message d'erreur du PDF scanné est décrit. | PRD OQ-3 et version A : « Lecture du PDF… page n sur N », PDF scanné repéré avant l'envoi, message pour un PDF abîmé ou protégé. |
| E8 | **Écrans non décrits** | Seulement 3 écrans. | À décrire en plus : connexion, inscription, mot de passe oublié par e-mail (CAP-1, INV-30), création du code et « Code oublié » (CAP-2, INV-24, INV-9), administration (CAP-12), confirmation de suppression. |
| E9 | **Règles transversales non décrites** | Absentes. | Version A : accessibilité WCAG 2.2 AA (votre exigence), affichage sur téléphone, vouvoiement et ton, avertissement 1 minute avant le verrouillage, session expirée, déconnexion qui verrouille l'espace. |
| E10 | **Maquettes** | 4 écrans haute fidélité : tableau de bord, assistant, bibliothèque, espace personnel ([maquettes-b](maquettes-b/index.html)). | Version A : 3 maquettes haute fidélité (la bibliothèque et l'espace personnel sont sur la même page) et des maquettes basse fidélité des écrans secondaires. |
| E11 | **Vocabulaire** | Quelques termes de développeur (`PinCodeModal`, `animate-pulse`, `Empty`). | Version A : vocabulaire de l'écran en français courant ; les termes techniques sont réservés au code. |

**Points communs aux deux versions :** les mêmes parcours principaux (UJ-1 à UJ-4), le tableau de bord avec une question directe et des suggestions, l'historique à gauche de l'assistant, les sources citées, l'aveu d'ignorance, le marqueur « 🔒 Personnel » et le verrouillage après 15 minutes.

**Ce que la version B fait autrement :** le **périmètre interrogé** (partagés seuls, ou partagés + espace personnel) est annoncé dans un bandeau **en haut** du chat, alors que la version A l'écrit sous la barre de question ; un **badge de rôle** sur le tableau de bord ; une source s'ouvre dans un **volet**, sans quitter la conversation. Ces idées peuvent aussi être reprises dans la version A.
