---
name: NexaMind AI
status: final
updated: 2027-01-01
sources:
  - ../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md
  - DESIGN.md
  - "Atelier UX avec le porteur de projet, 2026-12-21"
  - "Vérification BMAD de l'UX, validée par le porteur de projet le 2026-12-21"
  - "Révision du planning, 2026-12-21 (PRD v1.7) : mot de passe oublié par e-mail seul, archivage en fin d'E01, PDF lu dans le navigateur"
  - "Fusion des versions A et B, validée par le porteur de projet le 2026-12-21 : apparence de B, contenu de A, historique à droite, ambre réservé au personnel"
  - "Architecture validée, 2026-12-22 (ARCHITECTURE.md) : limite de questions, taille des textes, code par appareil"
  - "Vérification de l'architecture, 2026-12-22 (PRD v1.10) : recherche par mots exacts, limites et plafond d'IA, documents supprimés, brouillons"
  - "Découpage en epics et sprints validé, 2026-12-22 (epics.md, PRD v1.11) : application complète sans IA, puis IA en dernier"
  - "Contrôle de préparation, corrections validées, 2026-12-22 (controle-preparation.md, PRD v1.12)"
---

# NexaMind AI — Expérience utilisateur (EXPERIENCE.md)

> **Qui lit ce document :** le porteur du projet, le jury et les assistants IA qui coderont les écrans.
> **Ce qu'il fixe :** l'organisation des écrans, ce que contient chacun, comment il réagit (vide, chargement, erreur, complet) et les parcours de bout en bout. L'apparence (couleurs, police, composants) est dans [DESIGN.md](DESIGN.md). **En cas de désaccord entre ce document et une maquette, ce document gagne.**
> **Version :** fusion du 2026-12-21. La mise en page (barre latérale à gauche) et l'apparence viennent de la version B ; le contenu des écrans, les états et l'accessibilité viennent de la version A. Les deux versions d'origine restent dans l'historique Git (commit « Ajoute la version B de l'UX, pour comparaison »).

**D'où vient chaque choix ?** Mêmes étiquettes que le PRD : **[PRD]** repris du PRD validé (avec son code : INV-, CAP-, UJ-, OKR-), **[Décision]** choisi ou validé par le porteur de projet le 2026-12-21 (atelier UX, vérification BMAD, puis révision du planning). Les sept [touches signature](#touches-signature) (S1 à S7) sont retenues (D26). Les [contraintes impératives](#contraintes-impératives) sont à vérifier dans le code produit. Les hypothèses H1 et H2, sur le mot de passe oublié, ont été confirmées le 2026-12-22 avec l'[architecture](ARCHITECTURE.md) : voir [Hypothèses ouvertes](#hypothèses-ouvertes). Les points non tranchés sont dans [Questions ouvertes](#questions-ouvertes).

## Sommaire

- [Mots utiles](#mots-utiles)
- [Fondations](#fondations)
- [Contraintes impératives](#contraintes-impératives) — quatre règles à vérifier dans le code produit
- [Avant l'arrivée de l'IA](#avant-larrivée-de-lia) — ce que montrent les écrans en attendant
- [Architecture de l'information](#architecture-de-linformation) — la liste des écrans et leur adresse
- [Navigation](#navigation) — le menu
- [Ton et rédaction](#ton-et-rédaction) — comment l'application parle
- [Composants : comportements](#composants--comportements)
- [Touches signature](#touches-signature) — sept petits détails qui distinguent NexaMind AI
- [États communs](#états-communs) — vide, chargement, erreur, complet, accès refusé
- [Écrans](#écrans) — le contenu et les états de chaque écran
- [Interactions](#interactions) — clavier, souris, doigt
- [Accessibilité](#accessibilité) — les règles WCAG 2.2 AA appliquées
- [Responsive](#responsive) — ordinateur, tablette, téléphone
- [Parcours clés](#parcours-clés) — neuf scénarios de bout en bout
- [Maquettes](#maquettes)
- [Décisions de l'atelier UX](#décisions-de-latelier-ux)
- [Vérification BMAD](#vérification-bmad) — chaque fonctionnalité du PRD, son écran et son parcours
- [Hypothèses ouvertes](#hypothèses-ouvertes)
- [Questions ouvertes](#questions-ouvertes)

## Mots utiles

| Terme | Explication simple |
|---|---|
| **Parcours (flow)** | La suite d'écrans et d'actions qu'une personne traverse pour atteindre un but (« trouver une procédure »). |
| **Architecture de l'information** | La liste des écrans, leur adresse et la façon de passer de l'un à l'autre. Le plan du bâtiment. |
| **État vide** | Ce que montre un écran quand il n'y a encore rien à afficher (aucun document, aucune conversation). |
| **État de chargement** | Ce que montre un écran pendant qu'il attend des données. |
| **État d'erreur** | Ce que montre un écran quand quelque chose a échoué, avec la façon de s'en sortir. |
| **État complet** | L'écran normal, rempli de données. |
| **Squelette** | Des blocs gris qui ont la forme du contenu à venir, affichés pendant le chargement. |
| **Fenêtre (modale)** | Un cadre qui s'ouvre par-dessus la page et demande une réponse avant de continuer. |
| **Message flottant (toast)** | Une courte confirmation qui apparaît en bas de l'écran puis disparaît (« Document ajouté »). |
| **Lecteur d'écran** | Un logiciel qui lit l'écran à voix haute pour les personnes aveugles ou malvoyantes. |
| **Barre latérale** | La colonne fixe à gauche de l'écran, qui contient le menu, le coffre personnel et le profil. |
| **Volet (drawer)** | Un panneau qui glisse depuis le bord droit de l'écran, par-dessus la page, et se ferme sans la quitter. |
| **Maquette haute / basse fidélité** | Haute : l'écran tel qu'il sera, en couleurs et avec de vrais textes. Basse (fil de fer) : des blocs gris qui montrent seulement l'emplacement des éléments. |

## Fondations

- **Une application web responsive** [PRD] : pensée d'abord pour l'ordinateur (travail quotidien), entièrement utilisable sur téléphone (consultation, questions rapides). Pas d'application mobile à installer.
- **En français**, vouvoiement [Décision].
- **Accessibilité : WCAG 2.2 niveau AA** dès le départ [Décision] — détail dans [Accessibilité](#accessibilité).
- **Deux rôles** [PRD] : collaborateur et administrateur. L'interface d'un collaborateur ne montre **jamais** ce qu'il n'a pas le droit de faire (pas de bouton grisé) [PRD CAP-4].
- **Deux mondes de documents** [PRD] : les **documents partagés** (tout le monde les lit) et l'**espace personnel** (l'auteur seul, derrière un code à 6 chiffres). L'ambre et le cadenas 🔒 signalent toujours le personnel ; le bleu et le globe 🌐, le partagé.
- **Le serveur décide, l'écran affiche** [PRD INV-21, INV-25] : l'interface masque ce qui est interdit pour le confort, mais la protection réelle est faite par la base de données et le serveur. Un écran ne doit jamais être la seule barrière.

## Contraintes impératives

Exigées par le porteur de projet le 2026-12-21. Elles s'appliquent **à tout le code produit** (maquettes aujourd'hui, application ensuite) : un écran qui ne les respecte pas n'est pas terminé. Chaque lot de développement les vérifie avant d'être accepté. Seul le bandeau « Hors connexion » est facultatif [Décision du 2026-12-22].

| # | Contrainte | Où | Comment la vérifier |
|---|---|---|---|
| C1 | **Code couleur de confidentialité** [PRD INV-20] : bleu + icône globe 🌐 + mot « Partagé » pour les documents partagés ; ambre + icône cadenas 🔒 + mot « Personnel » pour l'espace personnel et pour chaque source personnelle citée par l'assistant. La couleur n'est jamais seule. | Listes de documents, volet de lecture, page document, pilules de source, historique, bandeau de portée, formulaire d'ajout | Afficher une réponse qui cite une source personnelle : la pilule porte « 🔒 Personnel ». Passer l'écran en noir et blanc : partagé et personnel restent distincts grâce à l'icône et au mot. |
| C2 | **Tous les états de chaque écran** : vide, chargement, erreur et complet, tels que décrits dans [Écrans](#écrans) et [États communs](#états-communs). **Fenêtre du code à 6 chiffres** : 5 essais au maximum puis blocage de 15 minutes [PRD INV-8], message « Il vous reste {n} essais », et rappel « Code unique, non modifiable et non récupérable » dans la fenêtre comme à la création [PRD INV-24]. | Tous les écrans ; [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel) | Pour chaque écran, provoquer les 4 états (base vide, réseau ralenti, serveur coupé, données normales). Saisir 5 codes faux : l'ouverture est bloquée 15 minutes, compte à rebours visible ; le blocage tient même après un rechargement de la page (il est compté par le serveur, INV-25). |
| C3 | **Boutons Modifier et Supprimer masqués** sur un document partagé si la personne connectée n'est **ni son auteur, ni administrateur** [PRD INV-10, INV-11]. Masqués veut dire absents de la page (pas grisés, pas cachés au survol). Le serveur et la base refusent aussi l'action (INV-21). | Bibliothèque, volet et page du document, tableau de bord | Se connecter en collaborateur : les boutons n'apparaissent que sur ses propres documents. Appeler directement l'adresse de modification d'un document d'un collègue : refus. Se connecter en administrateur : les boutons sont sur tous les documents partagés. |
| C4 | **Lisible sur ordinateur et sur téléphone** : barre latérale à gauche sur ordinateur, ☰ à droite sous 1024 px, une colonne sous 768 px, **aucun défilement horizontal à 320 px**, zoom à 200 % sans perte, cibles de 44 × 44 px au doigt. | Tous les écrans | Tester chaque écran à 1280, 768, 390 et 320 px de large, puis à 200 % de zoom. Dans les maquettes : options « Ordinateur », « Téléphone » et « Petit téléphone (320 px) » de l'outil. |

## Avant l'arrivée de l'IA

L'IA est construite en dernier (voir [epics.md](epics.md)). Le reste de ce document décrit l'application **finale**. Jusqu'à l'arrivée de l'IA, le tableau ci-dessous remplace les passages concernés [Décision du 2026-12-22].

**Règle :** aucun bouton, lien ou texte ne parle d'une fonction d'IA absente.

| Endroit | Ce qu'on voit en attendant l'IA |
|---|---|
| Connexion, inscription | Les textes et promesses ne parlent ni d'assistant ni de question. Accroche : « La mémoire de NexaWorks, au même endroit. » À la place de la promesse « Des réponses sourcées » : « Des documents classés et partagés ». Les textes d'origine reviennent avec l'assistant. |
| Menu | Le lien « Assistant IA » arrive avec la story 4.5 [2027-01-01]. L'espace personnel est un onglet de « Bibliothèque ». |
| Tableau de bord | À la place de la barre de question : « Rechercher un document », par mots exacts, qui ouvre la Bibliothèque avec les résultats. Deux chiffres : documents partagés et documents personnels. Ni suggestions, ni ligne de portée, ni conversations. La carte de l'administrateur n'affiche pas les documents en erreur. |
| Premiers pas ([S5](#touches-signature)) | La deuxième étape est « Ouvrir un document ». Elle devient « Poser une première question » avec l'assistant. |
| Bibliothèque et espace personnel | Champ « Rechercher un mot… ». Recherche par mots exacts, sans message de secours ni mention de « pertinence » : les documents qui ont le mot dans leur titre ou leurs mots-clés, puis les plus récents. Pas de lien vers l'assistant. |
| Document et volet de lecture | Ni statut, ni résumé, ni « Demander à l'assistant ». |
| Ajouter ou modifier | Pas d'étape « Résumé ». Après l'ajout : « Document ajouté. » |
| Supprimer | « Supprimer « {titre} » ? Il disparaîtra de la bibliothèque, avec son fichier. Cette action est définitive. » |
| Code oublié, avant l'archivage | « … Vous pouvez continuer à utiliser la bibliothèque partagée. » |
| Administration | Ni colonne ni filtre « Statut ». Les documents et les catégories sont en lignes, comme dans la bibliothèque, à toutes les tailles [2026-12-29]. |
| Palette ([S4](#touches-signature)) | Champ « Rechercher un document… » et les 3 derniers documents ouverts, sans question suggérée. |

**Quand l'IA arrive :** les documents ajoutés avant elle affichent « Erreur », avec « Ce document n'a pas encore été préparé. » et « Réessayer ». Pour un document personnel, l'espace doit être ouvert.

## Architecture de l'information

| Écran | Adresse [Décision, ajustable par l'architecture] | Qui le voit | À quoi il sert | Maquette |
|---|---|---|---|---|
| Connexion | `/connexion` | Visiteur | Se connecter | [Basse fidélité](maquettes/ecrans-secondaires.html#connexion) |
| Inscription | `/inscription` | Visiteur | Créer un compte collaborateur | [Basse fidélité](maquettes/ecrans-secondaires.html#inscription) |
| Mot de passe oublié | `/mot-de-passe-oublie` | Visiteur | Choisir un nouveau mot de passe grâce au lien reçu par e-mail | [Basse fidélité](maquettes/ecrans-secondaires.html#mot-de-passe) |
| **Tableau de bord** | `/` | Connecté | Accueil : poser une question, voir les nouveautés | [**Haute fidélité**](maquettes/tableau-de-bord.html) |
| **Assistant** | `/assistant` et `/assistant/{id}` | Connecté | Converser avec l'IA ; historique | [**Haute fidélité**](maquettes/assistant.html) |
| **Bibliothèque — partagés** | `/bibliotheque` | Connecté | Lister, chercher, filtrer les documents partagés | [**Haute fidélité**](maquettes/bibliotheque.html) |
| **Bibliothèque — espace personnel** | `/bibliotheque/personnel` | Son propriétaire | Créer le code, ouvrir l'espace, gérer ses dossiers clients | [**Haute fidélité**](maquettes/espace-personnel.html) |
| Document | `/documents/{id}` | Selon les droits | Lire un document, son résumé, le modifier | [Basse fidélité](maquettes/ecrans-secondaires.html#document) |
| Ajouter / modifier un document | `/documents/nouveau`, `/documents/{id}/modifier` | Connecté (modifier : auteur ou administrateur) | Ajouter un fichier ou un texte, le classer, valider le résumé | [Basse fidélité](maquettes/ecrans-secondaires.html#ajout) |
| Administration | `/admin` | Administrateur | Tous les documents partagés, catégories, liste des utilisateurs | [Basse fidélité](maquettes/ecrans-secondaires.html#admin) |
| Page introuvable / accès refusé | — | Tous | Expliquer et ramener à l'accueil | — |

Règles :
- Un visiteur non connecté qui demande n'importe quelle adresse arrive sur **Connexion**, puis, une fois connecté, **revient à l'adresse demandée** [PRD INV-1].
- Un utilisateur connecté qui ouvre `/connexion` ou `/inscription` est envoyé au Tableau de bord.
- Fenêtres : **une seule à la fois**, jamais une fenêtre ouverte par-dessus une autre.

```mermaid
flowchart TD
    V[Visiteur] --> C[Connexion] --> TB[Tableau de bord]
    V --> I[Inscription] --> TB
    C --> MDP[Mot de passe oublié : lien par e-mail] --> C
    TB --> A[Assistant]
    TB --> B[Bibliothèque - partagés]
    B --> P[Espace personnel 🔒]
    B --> D[Document]
    P --> D
    A -- source citée --> D
    B --> N[Ajouter un document]
    P --> N
    TB -. administrateur .-> AD[Administration]
```

## Navigation

**Choix du porteur de projet [Décision, fusion du 2026-12-21] :** une **barre latérale à gauche** sur ordinateur (comme les maquettes du formateur), rangée derrière un bouton **☰ à droite** sur tablette et téléphone. Elle remplace le menu horizontal de la version A.

| Zone de la barre latérale (250 px) | Contenu |
|---|---|
| Haut | Logo « NexaMind AI » (lien vers le Tableau de bord) |
| Menu | Tableau de bord · Bibliothèque · Assistant IA · Administration *(administrateur seulement)*. Lien actif sur fond indigo pâle. |
| Sous le menu | Bouton « Rechercher… Ctrl K » qui ouvre la palette de recherche ([S4](#touches-signature)) |
| Bas | Le **coffre personnel** (voir ci-dessous), puis le profil : avatar, nom, rôle, bouton « Se déconnecter » |

**Tablette et téléphone (< 1024 px)** : une barre du haut avec le logo à gauche et, à droite, l'état de l'espace (« 🔒 Verrouillé » ou « 🔓 Ouvert ») puis le bouton ☰. « Verrouillé » est un bouton : il ouvre la fenêtre du code. « Ouvert » est un lien : il mène à l'espace personnel [Décision du 2026-12-28]. Le ☰ fait glisser la barre latérale depuis la droite, avec un voile sombre derrière ; il devient ✕. Le volet se ferme par ✕, par la touche Échap, en touchant le voile ou en choisissant un lien. Fermé, il est retiré du parcours au clavier.

**Coffre personnel** (toujours visible, en bas de la barre latérale) :
- Verrouillé : « 🔒 Espace perso verrouillé · Vos dossiers clients sont masqués. » + bouton « Ouvrir » → la fenêtre du code.
- Ouvert : « 🔓 Espace perso ouvert », l'**anneau de minuterie** avec les minutes restantes avant le verrouillage automatique ([S3](#touches-signature)), bouton « Verrouiller ».
- Jamais créé : « Créez votre espace pour ranger vos dossiers clients à l'abri. » + « Créer mon espace ».
- Il se met à jour partout dès que l'espace s'ouvre ou se verrouille.

**Dans la page Assistant**, une seconde navigation propre à l'écran : la liste des conversations, **en colonne à droite du chat** sur ordinateur [Décision, fusion], dans un volet ouvert par le bouton « Historique » sur téléphone.

## Ton et rédaction

Vouvoiement, phrases courtes, verbes d'action, aucun jargon technique (jamais « vectorisation », « RAG », « chunk » à l'écran) [Décision].

| À faire | À ne pas faire |
|---|---|
| « Ajouter le document » | « Valider » |
| « Je n'ai pas trouvé cette information dans les documents. » | « Aucun résultat pertinent (score < 0,7). » |
| « Votre espace personnel est verrouillé. Saisissez votre code pour l'ouvrir. » | « Accès refusé (403). » |
| « Code incorrect. Il vous reste 2 essais. » | « Erreur d'authentification. » |
| « Préparation en cours… Le document sera interrogeable dans moins d'une minute. » | « Indexation pgvector en cours. » |
| « Supprimer « Procédure de facturation » ? Cette action est définitive. » | « Êtes-vous sûr ? » |
| « Bonjour Léa » | « Bienvenue sur la plateforme NexaMind AI ! 🚀 » |

Règles d'écriture :
- Les boutons disent **ce qui va se passer** (« Ouvrir mon espace », « Envoyer »).
- Un message d'erreur dit **ce qui s'est passé** et **quoi faire**, sans accuser l'utilisateur.
- Dates : « aujourd'hui à 14 h 32 », « hier », « 12 déc. » ; nombres : « 18 documents ».
- Pas d'emoji dans les phrases ; seules les icônes 🔒 🔓 sont réservées à l'espace personnel.

## Composants : comportements

L'apparence de chaque composant est dans [DESIGN.md — Components](DESIGN.md#components).

| Composant | Où | Comportement |
|---|---|---|
| **Barre de question** | Tableau de bord, Assistant | Zone de texte qui s'agrandit jusqu'à 6 lignes. **Entrée** envoie, **Maj + Entrée** va à la ligne. Bouton « Envoyer » désactivé tant que le champ est vide. 2 000 caractères au maximum [Décision du 2026-12-22] : au-delà, « Votre question est trop longue. Raccourcissez-la pour l'envoyer. » Au Tableau de bord, envoyer ouvre l'Assistant avec une nouvelle conversation. La portée est toujours affichée [PRD INV-16] : au Tableau de bord, une ligne sous la barre (« Réponses fondées sur les documents partagés », ou « … et sur votre espace personnel ») ; dans l'Assistant, un bandeau en haut du chat (« 🌐 Interroge : Partagés uniquement » + « Ouvrir mon espace », ou « 🔓 Interroge : Partagés + Espace personnel »). |
| **Réponse de l'assistant** | Assistant | Le texte s'affiche **au fur et à mesure** de sa rédaction [PRD OKR-3]. Sous la réponse, dans cet ordre : la **ligne de preuve** ([S2](#touches-signature)), « Sources » (une pilule par document cité, 8 au maximum [Décision du 2026-12-23]) puis « À lire aussi » (jusqu'à 3 documents au-dessus du seuil de ressemblance, mais non cités ; rubrique absente s'il n'y en a aucun) [PRD CAP-8]. Bouton « Copier la réponse ». |
| **Source citée (pilule)** | Assistant | Pilule bleue avec globe (partagée) ou ambre avec cadenas, « Personnel · {titre} » [PRD INV-20]. Clic : ouvre le **volet de lecture** sur le passage cité, surligné ([S1](#touches-signature)), sans quitter la conversation [Décision, fusion]. Si l'espace s'est verrouillé entre-temps, le clic ouvre la fenêtre du code. Si le document a été **supprimé**, la pilule devient « Document supprimé », garde son icône (globe ou cadenas) et n'est plus cliquable ; la réponse reste affichée [Décision du 2026-12-22, PRD INV-32]. |
| **Volet de lecture** | Assistant, Bibliothèque, Tableau de bord | Glisse depuis la droite (plein écran sur téléphone). Badges, titre, auteur et date, **résumé en 3 points**, contenu complet, puis « Ouvrir la page du document » (écran 7) et « Demander à l'assistant ». Se ferme par ✕, Échap ou clic sur le voile ; le focus revient à la pilule ou au titre d'origine. |
| **Palette Ctrl + K** | Partout | Voir [S4](#touches-signature). |
| **Liste des conversations** | Assistant (colonne de droite) | Groupée par « Aujourd'hui », « Hier », « Cette semaine », « Plus ancien ». Titre = début de la première question (50 caractères). Une conversation qui a utilisé des documents personnels porte un petit cadenas ; espace verrouillé, son titre devient « 🔒 Conversation personnelle », ici comme au Tableau de bord [Décision du 2026-12-22]. Conversation active surlignée. Bouton « + Nouvelle conversation » en tête. |
| **Ligne de document** | Bibliothèque, Administration | Clic sur le titre : ouvre le **volet de lecture**. Le format est écrit : « PDF », « TXT », « Markdown » ou « Texte » (texte collé). Clic sur la catégorie : filtre la liste par cette catégorie ; « Partagé » est une information, sans aspect de bouton. Bouton « Télécharger » pour toute personne qui peut lire le document [Décision du 2026-12-28]. Boutons « Modifier » et « Supprimer » **présents seulement** pour l'auteur et l'administrateur [PRD INV-10, INV-11]. Badge « Nouveau » sur les documents ajoutés depuis la dernière visite ([S6](#touches-signature)). |
| **Recherche** | Bibliothèque | **Portée [Décision] :** l'onglet « Documents partagés » cherche seulement dans les documents partagés ; l'onglet « Mon espace » cherche seulement dans les documents personnels (espace ouvert). Seul l'assistant mélange les deux, quand l'espace est ouvert [PRD INV-16]. Champ « Rechercher par le sens… ». La recherche part après Entrée ou clic sur la loupe (pas à chaque lettre). Les résultats sont classés « par pertinence », avec l'extrait le plus proche de la question. ✕ efface et revient à la liste [PRD CAP-7]. **Secours :** si l'IA est en panne ou si une limite du jour est atteinte, la recherche se fait par mots exacts, avec un message [PRD INV-33]. |
| **Filtres** | Bibliothèque | Liste déroulante « Catégorie » et case « Mes documents seulement ». Dans l'espace personnel, ces deux filtres sont absents : tous les documents y sont à l'utilisateur et dans « Dossiers clients ». Les filtres s'appliquent aussi aux résultats de recherche. Le nombre de résultats est annoncé aux lecteurs d'écran. |
| **Cases du code** | Espace personnel | 6 cases, une par chiffre ; le curseur avance tout seul ; Retour arrière recule ; **coller un code de 6 chiffres remplit les 6 cases** (règle WCAG : on ne bloque pas le copier-coller ni les gestionnaires de mots de passe). Validation automatique au 6ᵉ chiffre. Seuls les chiffres sont acceptés (clavier numérique sur téléphone). |
| **Coffre personnel** | Barre latérale | Voir [Navigation](#navigation). |
| **Fenêtre du code** | Espace personnel, sources personnelles, ajout d'un document personnel | Fenêtre centrée (en bas de l'écran sur téléphone) : cadenas ambre, « Votre espace personnel est verrouillé », les 6 cases, rappel « Code unique, non modifiable et non récupérable », bouton « Ouvrir mon espace », lien « Code oublié ? ». ✕ referme sans ouvrir. |
| **Avertissement de verrouillage** | Partout, espace ouvert | **1 minute avant** le verrouillage automatique (après 14 min d'inactivité), une fenêtre : « Votre espace personnel va se verrouiller dans 60 secondes. » Boutons « Rester ouvert » (principal) et « Verrouiller maintenant ». Compte à rebours lu par les lecteurs d'écran toutes les 20 s. Règle WCAG « délai réglable » [Décision — complète PRD INV-7]. |
| **Verrouillage sans réponse du serveur** | Partout | « Verrouiller maintenant » masque l'espace tout de suite, dans tous les onglets, même si le serveur ne répond pas. En cas de doute, l'espace reste masqué : seul un code juste, confirmé par le serveur, le réaffiche. Message, après une erreur ou 8 secondes sans réponse, visible aussi sur téléphone quand le menu est fermé : « Votre espace est masqué, mais le serveur ne répond pas. Nous réessayons de le verrouiller : gardez cette page ouverte. » Un essai toutes les 3 secondes ; le message disparaît dès que la base confirme, ou dès qu'un code juste rouvre l'espace. Recharger la page ou ouvrir un autre onglet ne réaffiche pas l'espace, et les essais continuent [Décision du 2026-12-26]. |
| **Erreurs d'un formulaire** | Tous les formulaires | L'erreur d'un champ, et sa ligne dans le résumé, s'effacent dès que ce champ est modifié ; les autres restent. Un message général s'efface à la première modification. Un champ rempli par le navigateur compte comme une saisie. E-mail vide : « Saisissez votre adresse e-mail. » [Demande du 2026-12-25]. |
| **Fenêtre de confirmation** | Suppression, code oublié | Titre qui nomme l'objet, conséquence en une phrase, bouton d'action (rouge pour supprimer) et « Annuler ». Le focus va sur « Annuler » à l'ouverture. Échap = Annuler. |
| **Message flottant** | Partout | Confirme une action réussie (« Document ajouté »). Annoncé aux lecteurs d'écran. Jamais pour une erreur bloquante (celles-ci restent affichées dans la page). |
| **Statut de document** | Listes, page document | Pastille + mot : « En préparation » (gris-bleu) → « Prêt » (vert), mis à jour sans recharger la page, ou « Erreur » (rouge) avec la raison et « Réessayer » [PRD cycle de vie du document]. Un document jamais préparé est « À préparer » (cercle gris vide) ; sur sa page et dans le volet : « Ce document n'a pas encore été préparé. » et « Réessayer » [Décision du 2026-12-30]. |

## Touches signature

Sept petits détails ajoutés le 2026-12-21 pour que NexaMind AI ne ressemble pas aux autres projets du même challenge [Décision D26 : toutes retenues]. Chacun est simple à construire et sert le but du produit : **prouver d'où viennent les réponses et protéger le privé**. Aucun ne change le périmètre du PRD. Leur apparence est dans [DESIGN.md — Touches signature](DESIGN.md#touches-signature) ; dans les maquettes, la plupart portent une étiquette orange en pointillés.

| # | Nom | Comportement | Lien avec le PRD |
|---|---|---|---|
| S1 | **Passage surligné** | Une source ouverte depuis une réponse ouvre le volet de lecture **déjà défilé jusqu'au passage utilisé**, surligné en indigo pâle avec la mention « Passage utilisé par l'assistant ». Même chose sur la page complète du document (écran 7). | Vérifier une source (UJ-1, INV-19) |
| S2 | **Ligne de preuve** | Sous chaque réponse : « ✓ Fondée sur {n} passages de {m} documents · mis à jour il y a {durée} » (date de la dernière modification du plus ancien document cité). Les documents supprimés ne comptent plus pour la date ; si tous le sont, la partie « mis à jour » disparaît. Ligne absente si l'assistant n'a rien trouvé. | Réponses sourcées (CAP-8), crainte d'une information obsolète |
| S3 | **Coffre à minuterie** | Espace ouvert : un anneau se vide en 15 minutes dans le coffre, avec les minutes restantes. Toute activité le remplit à nouveau. À 1 minute, l'avertissement s'affiche (D2). | Verrouillage automatique (INV-7, INV-25) |
| S4 | **Ctrl + K** | Depuis n'importe quel écran connecté, Ctrl + K (⌘ + K sur Mac), ou le bouton « Rechercher… » de la barre latérale, ouvre une palette : un champ « Posez une question ou cherchez un document… », 2 questions suggérées et les 3 derniers documents ouverts, propres au compte et effacés à la déconnexion volontaire (un document personnel n'y apparaît que si l'espace est ouvert). Entrée pose la question à l'assistant ; ↑ ↓ choisissent ; Échap ferme et rend le focus. Raccourci à deux touches (règle WCAG 2.1.4 respectée). | Assistant (CAP-8), recherche (CAP-7) |
| S5 | **Premiers pas** | Nouvel utilisateur : sur le Tableau de bord, une carte « Vos premiers pas » avec 3 étapes à cocher (créer son compte ✓, poser une première question, créer son espace personnel ; [avant l'IA](#avant-larrivée-de-lia), la deuxième est « Ouvrir un document ») et une barre de progression. Elle disparaît une fois les 3 étapes faites, ou si on la ferme. | Premier succès en moins de 3 minutes (OKR-6) |
| S6 | **Nouveau depuis votre visite** | *Facultatif [Décision du 2026-12-22].* Une nouvelle visite commence après 30 minutes sans activité. Sous « Bonjour Léa » : « {n} nouveaux documents depuis votre dernière visite » (lien vers la liste) ; un badge « Nouveau » sur ces documents dans le Tableau de bord et la Bibliothèque. Masqué s'il n'y a rien de nouveau. | Tableau de bord (CAP-10) |
| S7 | **Constellation vivante** | Le symbole de l'IA est une constellation de 4 points. Pendant « Je cherche dans les documents… », ses points s'allument l'un après l'autre, à la place des trois petits points habituels. Immobile si l'utilisateur a demandé de réduire les animations. | Identité visuelle |

## États communs

Ces règles valent pour tous les écrans ; chaque écran précise ensuite son contenu.

| État | Traitement |
|---|---|
| **Chargement** (moins de 300 ms) | Rien ne s'affiche, pour éviter un clignotement. |
| **Chargement** (plus de 300 ms) | Squelettes qui reprennent la forme du contenu attendu. Le titre de la page et la barre latérale restent visibles. Annonce « Chargement… » pour les lecteurs d'écran. |
| **Vide** | Icône, titre, une phrase d'explication, **une** action principale. Jamais une page blanche. |
| **Erreur de chargement** | Encadré rouge dans la zone concernée : « Impossible de charger {quoi}. Vérifiez votre connexion puis réessayez. » + bouton « Réessayer ». Le reste de la page continue de fonctionner. |
| **Hors connexion** | *Facultatif [Décision du 2026-12-22] : sans lui, chaque écran garde son erreur et « Réessayer ».* Bandeau gris en haut du contenu : « Vous êtes hors connexion. Vos actions reprendront dès le retour du réseau. » Les boutons d'envoi sont désactivés avec cette raison. |
| **Erreur de formulaire** | Message sous chaque champ fautif + résumé en haut du formulaire (« 2 champs à corriger ») qui reçoit le focus, avec des liens vers les champs. |
| **Accès refusé** | Pour un document partagé d'un autre : le bouton n'existe simplement pas. Pour une adresse interdite tapée à la main (le document personnel d'un autre, `/admin` pour un collaborateur) : page « Ce contenu n'existe pas ou ne vous est pas accessible. » + « Retour à l'accueil ». On ne révèle jamais qu'un document personnel existe [PRD INV-3]. |
| **Session expirée** | Retour à la Connexion avec « Votre session a expiré. Reconnectez-vous. » puis retour à la page en cours. Le brouillon de question en cours est conservé [Décision]. Il est lié au compte : une autre personne qui se connecte ensuite ne le voit pas. |
| **Durée de connexion** | Fermer le navigateur déconnecte : il faut se reconnecter à la prochaine ouverture. Fermer un seul onglet ne déconnecte pas : il faut fermer toutes les fenêtres. Un navigateur réglé pour rouvrir ses onglets, ou qui continue en arrière-plan, peut garder la connexion : la règle suivante la ferme alors. L'espace personnel garde son code et ses 15 minutes [Décision du 2026-12-25]. |
| **Déconnexion sans activité** | Après 30 minutes sans clic, frappe, défilement ni ouverture de page, on est déconnecté, dans tous les onglets, quels que soient les réglages du navigateur. **1 minute avant**, une fenêtre : « Êtes-vous toujours là ? », avec le temps restant et « Rester connecté » ; pendant ce temps, seul ce bouton (ou Échap) compte. Ensuite : Connexion, avec « Vous avez été déconnecté après 30 minutes sans activité. Reconnectez-vous. », puis retour à la page en cours. Limite connue : avant la fin des 30 minutes, une autre personne sur le même ordinateur trouve le compte ouvert ; en partant, il faut cliquer sur « Se déconnecter » [Décision du 2026-12-26]. |
| **Déconnexion** | « Se déconnecter » ferme la session de l'appareil utilisé **et y verrouille l'espace personnel** ; les autres appareils restent connectés [Décision du 2026-12-23]. Le brouillon de question et la liste des derniers documents ouverts sont effacés [Décision du 2026-12-22]. Retour à la Connexion avec le message « Vous êtes déconnecté. » [Décision]. |
| **Action réussie** | Message flottant de confirmation (« Document ajouté », « Catégorie renommée », « Document supprimé »…). |
| **Complet** | L'écran normal décrit dans [Écrans](#écrans). |

## Écrans

### Fenêtre des cookies

- **Quand :** à la première visite, sur n'importe quelle page ; ensuite avec le lien « Cookies » (connexion, inscription, bas du menu) [Décision du 2026-12-23].
- **Contenu :** logo, « NexaMind AI respecte votre vie privée », une explication courte, « En savoir plus » et « J'ai compris ».
- **Pas de bouton « Refuser » :** l'application n'a que les cookies de connexion et d'activité, indispensables. Un vrai choix sera obligatoire si un cookie facultatif est ajouté.

### Écran 1 — Connexion

- **But :** entrer dans l'application en moins de 30 secondes.
- **Contenu :** logo et phrase d'accroche (« La mémoire de NexaWorks, à portée de question. ») ; champ « Adresse e-mail » ; champ « Mot de passe » avec bouton « Afficher » ; bouton principal « Se connecter » ; lien « Pas encore de compte ? Créer un compte ». Sur ordinateur, la page est en deux colonnes (formulaire à gauche, illustration et 3 promesses à droite) ; sur téléphone, une seule colonne.
- **Mot de passe oublié :** lien « Mot de passe oublié ? » sous le champ mot de passe, qui mène à l'[écran 10](#écran-10--mot-de-passe-oublié) [Décision, PRD INV-30].

| État | Ce qu'on voit |
|---|---|
| Vide | Formulaire vide, focus dans le champ e-mail. |
| Chargement | Bouton « Connexion… » avec roue, champs bloqués. |
| Erreur | Encadré au-dessus du formulaire : « Adresse e-mail ou mot de passe incorrect. » (sans dire lequel). Hors connexion : « Connexion impossible. Vérifiez votre réseau. » Trop de demandes, aussi à l'inscription : « Trop d'essais. Patientez quelques minutes puis réessayez. » |
| Après déconnexion | Encadré d'information : « Vous êtes déconnecté. » |
| Après réinitialisation | Encadré de succès : « Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe. » Si la fermeture des autres sessions a échoué deux fois : « Mot de passe modifié, mais vos autres appareils sont peut-être encore connectés. Déconnectez-vous sur chacun d'eux. Ici, connectez-vous avec votre nouveau mot de passe. » |
| Complet | Redirection vers le Tableau de bord, ou vers l'adresse demandée au départ [PRD INV-1]. |

### Écran 2 — Inscription

- **But :** créer un compte collaborateur en moins d'1 minute [PRD CAP-1, OKR-6].
- **Contenu :** « Nom » ; « Prénom » ; « Adresse e-mail » ; « Mot de passe » (8 à 64 caractères, avec une majuscule, une minuscule, un chiffre et un signe, sans accent ni trait d'union [Décision du 2026-12-23] ; chaque règle se coche en direct) ; bouton « Créer mon compte » ; lien « Déjà un compte ? Se connecter ». Aucun choix de rôle : tout nouveau compte est collaborateur [PRD INV-13].
- **Le code personnel n'est pas demandé ici** : il sera créé à la première ouverture de l'espace personnel, pour ne pas ralentir le premier succès [Décision].

| État | Ce qu'on voit |
|---|---|
| Vide | Formulaire vide, focus sur « Nom ». |
| Chargement | « Création… » avec roue. |
| Erreur | Sous le champ concerné : « Cette adresse e-mail a déjà un compte. Se connecter ? » ; « Le mot de passe doit contenir au moins 8 caractères. » ; « Il manque au mot de passe : une majuscule, un chiffre. » |
| Complet | Tableau de bord, avec un encadré de bienvenue (voir écran 3, cas « nouvel utilisateur »). |

### Écran 3 — Tableau de bord

- **But :** en un coup d'œil, poser une question et voir ce qui est nouveau [PRD CAP-10, OKR-6]. Maquette : [tableau-de-bord.html](maquettes/tableau-de-bord.html).
- **Contenu, de haut en bas :**
  1. « Bonjour {prénom} » (`h1`), le badge du rôle (« Collaborateur » ou « Administrateur ») et la date du jour, suivie de « {n} nouveaux documents depuis votre dernière visite » ([S6](#touches-signature)).
  2. **Grande barre de question** : « Posez votre question à l'assistant… » + 3 suggestions cliquables (ex. « Comment facture-t-on un client indépendant ? », « Qui contacter pour un congé ? », « Quelles sont les étapes d'accueil d'un nouveau client ? ») + la ligne de portée.
  3. **3 chiffres simples** : documents partagés (« 18 »), mes conversations (« 7 »), mes documents personnels (« — · Verrouillé » tant que l'espace est fermé [PRD INV-5], « 4 dossiers » s'il est ouvert, « À créer » s'il n'existe pas).
  4. **Derniers documents partagés** (colonne large) : les 5 plus récents (titre, badges Partagé et catégorie, statut, badge « Nouveau », date) + « Voir toute la bibliothèque ». Clic : volet de lecture.
  5. **Reprendre une conversation** (colonne étroite) : les 3 dernières + « Voir l'historique ».
- **L'espace personnel** n'a plus de carte à lui : son état et son action sont dans le coffre de la barre latérale et dans le 3ᵉ chiffre [Décision, fusion].
- **Administrateur :** même page + carte « Administration » sous les conversations (nombre d'utilisateurs, de catégories, de documents en erreur, lien). Aucun chiffre sur les espaces personnels des autres [PRD INV-12].
- **Mise en page :** ordinateur : barre de question pleine largeur, puis 3 chiffres en ligne, puis 2 colonnes. Téléphone : tout en une colonne, dans l'ordre ci-dessus.

| État | Ce qu'on voit |
|---|---|
| Vide (nouvel utilisateur) | Carte « Bienvenue Karim ! Vos premiers pas » ([S5](#touches-signature)) : « L'assistant répond à partir des documents de NexaWorks et cite toujours ses sources. » et les 3 étapes. La zone conversations dit « Pas encore de conversation. Essayez une question suggérée ci-dessus. » Pas de ligne « nouveaux documents ». Les documents partagés sont déjà là (base pré-remplie [PRD CAP-11]). |
| Chargement | Le bonjour et la barre de question sont **utilisables tout de suite** ; chiffres et listes en squelettes. |
| Erreur | Chaque bloc échoue séparément : « Impossible de charger les derniers documents. » + « Réessayer ». La barre de question reste utilisable. |
| Complet | Comme décrit ci-dessus. |

### Écran 4 — Assistant

- **But :** obtenir une réponse juste et sourcée, et retrouver ses échanges [PRD CAP-8, CAP-9]. Maquette : [assistant.html](maquettes/assistant.html).
- **Mise en page :**
  - Ordinateur : barre latérale à gauche ; au centre, le bandeau de portée, le fil de la conversation (largeur de lecture max. 760 px) et la barre de question collée en bas ; **à droite, la colonne de l'historique (280 px)** [Décision, fusion — comme les maquettes du formateur].
  - Téléphone : le fil prend tout l'écran ; en haut, bouton « Historique » (ouvre la liste dans un volet) et bouton « + Nouvelle ».
- **Contenu du fil :** questions (bulles indigo à droite), réponses (bulles blanches à gauche, précédées du symbole constellation), et sous chaque réponse :
  - **Ligne de preuve** : « ✓ Fondée sur 3 passages de 2 documents · mis à jour il y a 4 jours » ([S2](#touches-signature)) ;
  - **Sources** : pilules cliquables (globe + titre, ou cadenas + « Personnel · titre ») qui ouvrent le volet de lecture au passage cité [PRD INV-19, INV-20] ;
  - **À lire aussi** : jusqu'à 3 documents suggérés (surtout utile au nouvel arrivant) [PRD CAP-8] ;
  - action « Copier ».
- **Portée affichée en haut du chat** [PRD INV-16] : bandeau bleu « 🌐 Interroge : Partagés uniquement » avec le lien « Ouvrir mon espace », ou bandeau ambre « 🔓 Interroge : Partagés + Espace personnel ».

| État | Ce qu'on voit |
|---|---|
| Vide (nouvelle conversation) | Symbole constellation, « Que voulez-vous savoir ? », phrase « Je réponds à partir des documents de NexaWorks, et je cite toujours mes sources. », 4 suggestions de questions cliquables. |
| Chargement (question envoyée) | La question apparaît aussitôt ; dessous, « Je cherche dans les documents… » avec la constellation qui s'allume point par point ([S7](#touches-signature)) ; puis le texte s'écrit au fil de l'eau. Bouton « Arrêter » à la place d'« Envoyer ». Annonce lecteur d'écran : « Réponse en cours » puis « Réponse terminée » (pas de lecture mot à mot). |
| Chargement (ouverture d'une ancienne conversation) | Squelettes de bulles. |
| **Pas de réponse dans les documents** | Réponse normale de l'assistant : « Je n'ai pas trouvé cette information dans les documents de NexaWorks. » + « Essayez de reformuler, ou consultez la bibliothèque. » Pas de rangée Sources [PRD INV-18, OKR-2]. Ce n'est **pas** une erreur : pas de rouge. |
| Erreur (service d'IA en panne ou plus de 30 s) | Encadré rouge à la place de la réponse : « L'assistant est indisponible pour le moment. Votre question est conservée. Vous pouvez aussi chercher dans la bibliothèque. » + « Réessayer » [PRD INV-27]. |
| **Limite du jour atteinte** (30 questions) | Encadré d'information neutre, pas rouge, au-dessus de la barre de question : « Vous avez atteint la limite de 30 questions pour aujourd'hui. Revenez demain. Vous pouvez toujours chercher dans la bibliothèque. » Le bouton « Envoyer » est désactivé avec cette raison ; la question tapée est conservée. Remise à zéro à minuit, heure de Paris [Décision du 2026-12-22]. |
| **Limite de l'application atteinte** (tous comptes confondus) | Même encadré neutre : « L'assistant a atteint sa limite d'utilisation pour aujourd'hui. Il sera de nouveau disponible demain. Vous pouvez toujours chercher dans la bibliothèque. » « Envoyer » est désactivé ; la question tapée est conservée [Décision du 2026-12-22, PRD INV-34]. |
| **Minute de Google pleine** | Encadré neutre : « L'assistant reçoit beaucoup de questions en ce moment. Votre question est conservée. Réessayez dans une minute. » Cette question ne compte pas dans les 30 [Décision du 2027-01-01]. |
| **Premier lot du sprint 7** (4.5a, 4.5b) | Une question à la fois : la suivante remplace la précédente à l'écran. Les sources s'affichent sans clic. Pas encore là : « Ouvrir mon espace », ligne de preuve et « À lire aussi » (4.6), « Arrêter », « Réessayer » et bouton bloqué à la limite (4.7), historique (4.8) [2027-01-01]. |
| Erreur (historique) | Dans la colonne : « Impossible de charger vos conversations. » + « Réessayer ». Le fil reste utilisable. |
| Historique vide | « Vos conversations apparaîtront ici. » |
| Chargement de l'historique | 5 squelettes de lignes dans la colonne ; le fil reste utilisable. |
| Réponse interrompue | Après « Arrêter » : le début de la réponse reste affiché, suivi de la mention « Réponse interrompue » et d'un bouton « Réessayer ». Pas de rangée Sources si la réponse n'est pas terminée. |
| Réponses personnelles, espace verrouillé | Dans une ancienne conversation, une réponse qui a utilisé des documents personnels est masquée avec sa question, dans un encadré ambre : « 🔒 Réponse masquée. Cette réponse utilise des documents de votre espace personnel. Ouvrez votre espace pour l'afficher. » + « Ouvrir mon espace » [Décision — prolonge PRD INV-5]. |
| Complet | Fil de questions et réponses sourcées ; on peut poursuivre la conversation [PRD CAP-9]. |

### Écran 5 — Bibliothèque : documents partagés

- **But :** trouver, consulter et gérer les documents partagés [PRD CAP-3, CAP-4, CAP-7]. Maquette : [bibliotheque.html](maquettes/bibliotheque.html).
- **Contenu :** titre « Bibliothèque » et, à droite, le bouton principal « + Ajouter un document » (ouvre l'écran 8) ; deux onglets **« 🌐 Documents partagés (18) »** et **« 🔒 Mon espace personnel »** ; champ « Rechercher par le sens… » ; filtres « Catégorie » et « Mes documents seulement » ; liste des documents (voir [Ligne de document](DESIGN.md#components)), triés du plus récent au plus ancien, 20 par page avec « Afficher plus ». Clic sur un titre : **volet de lecture** (lecture rapide), avec « Ouvrir la page du document ».
- **Résultats de recherche :** « 3 résultats pour « facturer un freelance » — classés par pertinence », chaque résultat montre l'extrait trouvé, les mots proches surlignés. Liens « Poser plutôt la question à l'assistant » et « Effacer ».
- **Droits :** boutons « Modifier » et « Supprimer » uniquement sur ses propres documents (collaborateur) ou sur tous (administrateur).

| État | Ce qu'on voit |
|---|---|
| Vide (bibliothèque vide, cas théorique) | « La bibliothèque est vide. Ajoutez le premier document de l'équipe. » + « Ajouter un document ». |
| Vide (filtre ou recherche sans résultat) | « Aucun document ne correspond à « {recherche} ». » + « Effacer les filtres » + « Poser la question à l'assistant ». |
| **Recherche par mots exacts** (IA en panne ou limite du jour atteinte) | Encadré d'information neutre au-dessus des résultats : « La recherche par le sens est indisponible pour le moment. Voici les documents qui contiennent vos mots exacts. » La recherche fonctionne normalement, sans mention de « pertinence ». Même chose dans l'espace personnel [Décision du 2026-12-22, PRD INV-33]. |
| Chargement | 6 lignes squelettes. |
| Erreur | « Impossible de charger la bibliothèque. » + « Réessayer ». |
| Complet | Liste paginée, statuts à jour, badge « Nouveau » sur les documents récents. |
| Après un ajout | Message flottant « Document ajouté. » [2026-12-30 : le statut dit le reste] ; le document apparaît en tête, « En préparation ». |

### Écran 6 — Bibliothèque : mon espace personnel

- **But :** ranger ses dossiers clients à l'abri [PRD CAP-2, UJ-4]. Maquette : [espace-personnel.html](maquettes/espace-personnel.html).
- **Ses états propres** (en plus des états communs) :

| État de l'espace | Ce qu'on voit |
|---|---|
| **À créer** (premier accès) | « Créez votre code personnel ». Explication : « Ce code à 6 chiffres protège vos dossiers clients. Il est **unique, non modifiable et non récupérable**. » Conseil : « Évitez votre date de naissance ou 123456. » 6 cases, puis « Confirmez votre code » (6 cases). Case à cocher « J'ai compris que ce code ne pourra être ni changé ni récupéré » obligatoire. Bouton « Créer mon espace », **inactif tant que les deux codes ne sont pas complets et la case cochée** (la raison est écrite sous le bouton) [PRD INV-24, risques]. Si les deux codes diffèrent : « Les deux codes ne sont pas identiques. » |
| **Existe déjà** | L'espace a déjà été créé : la réponse à une première création s'est perdue, ou un autre appareil l'a créé. La fenêtre du code s'ouvre : « Votre espace existe déjà. Son code est celui que vous avez choisi la première fois. Saisissez-le pour l'ouvrir. » L'espace reste verrouillé, et rien ne dit si le code qui vient d'être tapé est le bon [Décision du 2026-12-24]. |
| **Verrouillé** | La **fenêtre du code** s'ouvre par-dessus l'onglet, dont le contenu reste masqué (blocs hachurés vides) : cadenas ambre, « Votre espace personnel est verrouillé », « Saisissez votre code à 6 chiffres pour l'ouvrir. », les 6 cases, rappel « Code unique, non modifiable et non récupérable », bouton « Ouvrir mon espace », lien « Code oublié ? ». Aucun titre ni nombre de documents personnels n'est visible [PRD INV-5]. |
| Vérification | Les cases sont bloquées, « Vérification… ». |
| **Code faux** | Cases en rouge, secousse légère (supprimée si animations réduites), « Code incorrect. Il vous reste {n} essais. » Les cases se vident, focus sur la première [PRD INV-8]. |
| **Vérification impossible** | Le serveur ne répond pas : « Impossible de vérifier votre code. Réessayez. » + bouton « Réessayer ». Les cases gardent le code. Dessous : « Vérifiez votre connexion. Votre essai a peut-être été compté. » Une panne avant la vérification ne compte pas comme un essai ; si la coupure arrive après, l'essai est déjà compté, et l'écran ne peut pas le savoir [Décision du 2026-12-24]. |
| **Bloqué** (5 erreurs) | « Trop d'essais. Réessayez dans 14:59 » (compte à rebours) et « Votre espace est bloqué jusqu'à {heure}. » Cases et bouton désactivés. Le lien « Code oublié ? » reste disponible [PRD INV-8]. |
| **Ouvert — complet** | Bandeau vert : « 🔓 Espace ouvert · il se verrouille après 15 minutes sans activité. » + « Verrouiller maintenant ». Puis la liste de ses documents personnels (même présentation que les partagés, bord ambre pâle, badge « 🔒 Personnel »), recherche, « + Ajouter un dossier client » [PRD INV-7]. |
| **Ouvert — vide** | « Votre espace est prêt. Ajoutez votre premier dossier client : il ne sera visible que par vous. » + « Ajouter un dossier client ». |
| **Code oublié** | Fenêtre : « Code oublié ? Votre espace actuel va être **archivé** (pas supprimé). Vous créerez un nouvel espace vide avec un nouveau code. Pendant 30 jours, vous pourrez rouvrir l'ancien espace en saisissant l'ancien code. Ensuite, il sera supprimé définitivement. » Boutons « Archiver et créer un nouvel espace » / « Annuler » [PRD INV-9, INV-29]. *Construit à la fin d'E01, si le temps le permet.* |
| **Code oublié — avant l'archivage** | Tant que l'archivage n'est pas construit [Décision du 2026-12-21, PRD INV-9] : fenêtre « Code oublié ? Votre code ne peut pas être récupéré. Votre espace reste verrouillé et vos documents ne sont pas perdus. Vous pouvez continuer à utiliser la bibliothèque partagée et l'assistant. » Bouton « J'ai compris ». Rien n'est supprimé. |
| **Espace archivé ouvert** *(avec l'archivage)* | Si l'utilisateur saisit le code d'un espace archivé, celui-ci s'ouvre [PRD INV-28], avec un bandeau ambre : « Vous consultez un espace archivé, en lecture seule. Il sera supprimé définitivement le {date}. » Aucun document ne peut être ajouté, modifié ou déplacé. |
| Archive expirée *(avec l'archivage)* | Le code d'un espace archivé déjà supprimé (plus de 30 jours) est traité comme un code incorrect : « Code incorrect. Il vous reste {n} essais. » [PRD INV-29]. |

- **Règle du verrouillage :** l'inactivité se mesure sur le serveur [PRD INV-25] ; l'avertissement 1 minute avant est décrit dans [Composants](#composants--comportements). Au verrouillage, tout document personnel affiché est masqué immédiatement et l'écran revient à « Verrouillé ».
- **Ce qui compte comme activité [Décision] :** tout clic, toute frappe au clavier et tout défilement dans l'application. L'application le signale au serveur au plus une fois par minute. Ainsi, l'espace ne se ferme pas pendant que l'utilisateur rédige un long document.
- **Déconnexion :** elle verrouille l'espace immédiatement [Décision].
- **Un code par appareil [Décision du 2026-12-22] :** ouvrir l'espace sur l'ordinateur ne l'ouvre pas sur le téléphone. Le blocage après 5 erreurs vaut, lui, pour tous les appareils : il empêche toute nouvelle ouverture pendant 15 minutes. Un espace déjà ouvert avec le bon code le reste ; s'il se verrouille pendant le blocage, il faut en attendre la fin [Décision du 2026-12-24].

### Écran 7 — Document

- **But :** lire un document et vérifier une source [PRD UJ-1]. Maquette : [basse fidélité](maquettes/ecrans-secondaires.html#document).
- **Deux façons de lire [Décision, fusion] :** le **volet de lecture** pour une lecture rapide sans quitter la page (depuis une source, la bibliothèque ou le tableau de bord), et cette **page complète**, qui a sa propre adresse (partage d'un lien, retour du navigateur, modification). Le volet mène à la page par « Ouvrir la page du document ». Arrivé depuis une source citée, la page défile jusqu'au passage utilisé, surligné ([S1](#touches-signature)).
- **Contenu :** fil d'Ariane (« Bibliothèque › Facturation ») ; titre ; badges catégorie, « 🔒 Personnel » s'il y a lieu, statut ; auteur, date d'ajout, « Modifié par {nom} le {date} » s'il y a lieu (utile quand l'administratrice modifie le document d'un collègue [PRD UJ-5]), format ; mots-clés ; encadré **« Résumé en 3 points »** (si le document fait plus de 300 mots) [PRD CAP-5], avec la mention « Ce résumé porte seulement sur le début du document. » si le texte dépasse 50 000 caractères (aussi dans le volet de lecture) ; le contenu complet (texte affiché dans la page ; pour un PDF, le texte extrait) ; actions : « Télécharger », pour toute personne qui peut lire le document : le fichier d'origine, sous son nom d'origine, ou un fichier `.txt` au nom du titre pour un texte collé [Décision du 2026-12-28] ; « Demander à l'assistant » (ouvre l'Assistant avec la question « À propos de « {titre} » : » pré-remplie [Décision]), et pour qui a le droit : « Modifier », « Supprimer ».

| État | Ce qu'on voit |
|---|---|
| Chargement | Squelette du titre et de 8 lignes de texte. |
| En préparation | Bandeau gris-bleu : « Préparation en cours… L'IA pourra bientôt utiliser ce document. Vous pouvez déjà le lire. » [2026-12-30 : l'assistant n'existe pas encore, et un long texte prend plus d'une minute] Le contenu est déjà lisible [PRD OKR-5]. |
| Erreur de préparation | Bandeau rouge : « Ce document n'a pas pu être préparé : {raison}. » + « Réessayer » ou « Remplacer le fichier » (auteur et administrateur). Si une limite d'IA est atteinte : « La limite de préparations est atteinte pour aujourd'hui. Ce document est enregistré et lisible, mais l'IA ne peut pas encore l'utiliser. Réessayez demain. » [2026-12-30 : même message pour la limite d'une personne et pour le plafond commun, car tous lisent la raison d'un document partagé] Si le document a été ajouté avant l'IA : « Ce document n'a pas encore été préparé. » + « Réessayer ». |
| Introuvable / interdit | Page « Ce contenu n'existe pas ou ne vous est pas accessible. » |
| Personnel, espace verrouillé | Pour son propriétaire seulement : saisie du code, puis retour au document. Ni titre ni nombre n'est affiché avant [Décision du 2026-12-22]. Pour toute autre personne : page introuvable. L'onglet du navigateur affiche « Dossier client », jamais le titre [2026-12-28, story 2.8]. |
| Complet | Comme décrit ci-dessus. |

### Écran 8 — Ajouter ou modifier un document

- **But :** verser un contenu en moins d'une minute [PRD CAP-3, CAP-5, UJ-3]. Maquette : [basse fidélité](maquettes/ecrans-secondaires.html#ajout).
- **Étapes sur une seule page**, dans l'ordre du parcours UJ-3 :
  1. **Contenu** — choix « Importer un fichier » (glisser-déposer ou « Choisir un fichier » ; PDF, TXT ou Markdown ; 20 Mo max.) ou « Coller un texte » (grande zone de texte) ; champ « Titre » (pré-rempli avec le nom du fichier).
  2. **Visibilité** — « Partagé avec toute l'équipe » ou « 🔒 Personnel (dossier client) ». Si l'espace est verrouillé, choisir « Personnel » demande le code dans une fenêtre. À chaque arrivée depuis l'espace personnel, « Personnel » est déjà choisi ; depuis la bibliothèque, « Partagé ». Si l'adresse ne dit pas d'où l'on vient, rien n'est choisi, et l'ajout demande : « Choisissez « Partagé » ou « Personnel ». » On peut toujours changer ce choix avant d'ajouter, même depuis l'espace [Décision du 2026-12-28, confirmée le 2026-12-29].
  3. **Résumé** — si le texte dépasse 300 mots, bouton « Générer le résumé » puis encadré « Résumé proposé en 3 points » modifiable, avec « Valider le résumé » ou « Régénérer ». Moins de 300 mots : étape masquée [PRD CAP-5]. **Plus de 50 000 caractères** (environ 20 pages) : l'encadré indique « Ce résumé porte seulement sur le début du document. », avant et après la génération [Décision du 2026-12-22].
  4. **Classement** — « Catégorie » (obligatoire, liste gérée par l'administrateur ; pour un document personnel, la catégorie est toujours **« Dossiers clients »**, affichée sans pouvoir être changée ; elle n'est pas proposée pour un document partagé [Décision du 2026-12-22, PRD INV-31]) ; « Mots-clés » (on tape puis Entrée, chaque mot devient une étiquette supprimable ; 5 max. [Décision]).
  5. Bouton principal « Ajouter le document » (« Enregistrer les modifications » en modification) ; « Annuler ».
- **Lecture d'un PDF [Décision du 2026-12-21, PRD OQ-3] :** dès que le fichier est choisi, son texte est extrait **dans le navigateur**, avant tout envoi. Seul ce texte propre part vers le serveur, avec le fichier d'origine (gardé pour la consultation). Un PDF sans texte lisible est donc signalé tout de suite, sans attendre l'envoi.
- **Après l'ajout :** page du document en « En préparation », message flottant « Document ajouté ».
- **Modification :** mêmes champs pré-remplis. **La visibilité ne peut pas être changée** après l'ajout : texte « Un document personnel ne peut jamais être partagé. » [PRD INV-4 ; Décision pour le sens partagé → personnel]. Le contenu se change par « Remplacer le fichier » (fichier) ou en modifiant la zone de texte (texte collé) [Décision]. Le nom du fichier est affiché : « Fichier actuel : Congés et absences.txt » ; un ancien fichier sans nom enregistré porte le titre du document. Quand on remplace un fichier, le titre prend le nom du nouveau, avec le message « Le titre a pris le nom du nouveau fichier. » et le bouton « Reprendre l'ancien titre » ; il reste modifiable à la main [Décision du 2026-12-28]. Si le contenu change et dépasse 300 mots, un nouveau résumé est proposé à valider [PRD CAP-5]. Enregistrer relance la préparation [PRD CAP-6, INV-26].
- **Brouillon protégé [Décision] :** si l'espace personnel se verrouille pendant la rédaction d'un document personnel, le formulaire est conservé ; après la saisie du code, l'utilisateur reprend où il en était. Pendant ce temps, la saisie n'est plus dans la page : « Votre espace personnel est verrouillé. Votre saisie est masquée : vous la retrouverez en l'ouvrant. » Recharger ou fermer l'onglet la perd, après la question du navigateur [2026-12-28, story 2.9].
- **Quitter sans enregistrer :** si le formulaire contient des changements, une fenêtre demande « Quitter sans enregistrer ? Vos modifications seront perdues. » → « Quitter » / « Rester sur la page ».

| État | Ce qu'on voit |
|---|---|
| Vide | Formulaire vide, « Importer un fichier » sélectionné. |
| Chargement (lecture du PDF) | Sous le fichier : « Lecture du PDF… page {n} sur {total} » ; « Ajouter le document » désactivé. |
| Chargement (envoi du fichier) | Barre de progression « Envoi… 45 % » ; « Ajouter le document » désactivé. |
| Chargement (résumé) | « Rédaction du résumé… » dans l'encadré (squelette de 3 lignes). |
| Fichier refusé (format, taille, scan, PDF illisible, texte trop long) | Le nom et la taille du fichier restent dans le cadre, comme pour un fichier accepté, avec une icône et le mot « Refusé » à la place de « Texte lu ». La raison est écrite sous le cadre. Le fichier n'est jamais envoyé et ne remplit pas le titre. Son nom disparaît avec « Retirer » ou quand on choisit un autre fichier. Un nom très long passe à la ligne [Décision du 2026-12-27]. |
| Erreurs | Format refusé : « Ce format n'est pas accepté. Choisissez un fichier PDF, TXT ou Markdown. » · Trop lourd : « Ce fichier dépasse 20 Mo. » · PDF scanné : « Ce PDF ne contient pas de texte lisible (c'est sans doute une image scannée). Ajoutez un PDF texte ou collez le texte. » [PRD OQ-3] · PDF illisible (abîmé ou protégé par un mot de passe) : « Ce PDF n'a pas pu être lu. Vérifiez qu'il s'ouvre sur votre ordinateur, ou collez le texte. » · Texte trop long (plus de 500 000 caractères, environ 200 pages) : « Ce document est trop long. Découpez-le en plusieurs documents. » [Décision du 2026-12-22] · Texte collé vide : « Le texte est vide. Collez le contenu à ajouter. » · Champs manquants : « Choisissez une catégorie. » · Espace bloqué (5 erreurs) : l'option « Personnel » est inactive, avec « Votre espace est bloqué jusqu'à {heure}. » · Résumé impossible : « Le résumé n'a pas pu être généré. Vous pouvez ajouter le document sans résumé ou réessayer. » · Limite de résumés atteinte (20 par jour) : « Vous avez atteint la limite de 20 résumés pour aujourd'hui. Vous pouvez ajouter le document sans résumé. » · Limite de toute l'application atteinte : « Les résumés sont indisponibles jusqu'à demain. Vous pouvez ajouter le document sans résumé. » |
| Complet | Document ajouté, redirection vers sa page. |

**Supprimer un document** (depuis la liste, la page du document ou l'administration) : fenêtre « Supprimer « {titre} » ? Il disparaîtra de la bibliothèque, avec son fichier, et ne sera plus utilisé par l'assistant. Cette action est définitive. » → « Supprimer » (rouge) / « Annuler ». Puis message « Document supprimé » [PRD INV-26].

### Écran 9 — Administration

- **But :** garder la base propre [PRD CAP-12, UJ-5]. Réservé à l'administrateur. Maquette : [basse fidélité](maquettes/ecrans-secondaires.html#admin).
- **Trois onglets :**
  - **Documents partagés** : tous les documents partagés, quel que soit l'auteur ; colonnes titre, catégorie, auteur, date, statut ; recherche, filtre par catégorie et par statut (« Préparation pour l'IA ») ; bouton « Préparer les documents (18) » s'il en reste à préparer, avec l'avancement « 7 sur 18 » [Décision du 2026-12-30] ; actions Modifier, Supprimer, Changer de catégorie. **Changer de catégorie** ouvre une petite fenêtre : liste des catégories, « Enregistrer » / « Annuler », puis le message « Catégorie modifiée ».
  - **Catégories** : liste avec le nombre de documents ; « + Nouvelle catégorie » ; renommer ; supprimer (impossible si la catégorie contient des documents : « Déplacez d'abord les 3 documents de cette catégorie. » [Décision]). Le nombre affiché ne compte **que les documents partagés** [PRD INV-12]. La catégorie **« Dossiers clients »** existe dès l'installation, est réservée aux documents personnels, ne peut être ni renommée ni supprimée, et n'apparaît pas dans le filtre des documents partagés [Décision].
  - **Utilisateurs** : lecture seule — nom, e-mail, rôle, date d'inscription [PRD]. **Aucune** information sur les espaces personnels [PRD INV-12].

| État | Ce qu'on voit |
|---|---|
| Vide | Catégories : « Aucune catégorie. Créez-en une pour classer les documents. » |
| Chargement | Tableau en squelettes. |
| Erreur | « Impossible de charger {onglet}. » + « Réessayer ». Catégorie en double : « Cette catégorie existe déjà. » |
| Complet | Tableaux ; sur téléphone, chaque ligne devient une carte. |

### Écran 10 — Mot de passe oublié

- **But :** choisir un nouveau mot de passe grâce au **lien reçu par e-mail** [Décision du 2026-12-21, PRD INV-30]. Maquette : [basse fidélité](maquettes/ecrans-secondaires.html#mot-de-passe).
- **Deux étapes, une par page :**
  1. **Votre adresse e-mail** — champ « Adresse e-mail » ; bouton « Recevoir le lien ». Ensuite, toujours le même message, que le compte existe ou non (pour ne pas révéler qui a un compte) : « Si un compte existe avec cette adresse, vous allez recevoir un e-mail. Le lien est valable 30 minutes. Pensez à regarder dans vos courriers indésirables. Si rien n'arrive après quelques minutes, réessayez. » Si l'envoi échoue, le message ne change pas : l'erreur est notée côté serveur, sans l'adresse [Décision du 2026-12-26].
  2. **Nouveau mot de passe** (page ouverte par le lien de l'e-mail) — « Nouveau mot de passe » et « Confirmez le mot de passe » (mêmes règles qu'à l'inscription) ; bouton « Enregistrer ». Puis retour à la Connexion avec « Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe. »
- **Important :** changer de mot de passe **ne rouvre pas l'espace personnel**. Son code à 6 chiffres reste non récupérable ; s'il est oublié aussi, c'est le cas « Code oublié » de l'[écran 6](#écran-6--bibliothèque--mon-espace-personnel) [PRD INV-24, INV-30]. Texte affiché à l'étape 2 : « Votre code d'espace personnel ne change pas. »
- **Valeurs de sécurité [Décision du 2026-12-22] :** lien valable 30 minutes et utilisable une seule fois, consommé au clic sur « Enregistrer » ; 3 demandes de lien maximum par heure ; toutes les sessions ouvertes sont déconnectées et les espaces personnels verrouillés après le changement.

| État | Ce qu'on voit |
|---|---|
| Vide | Étape 1, focus dans le champ e-mail. |
| Chargement | Bouton « Envoi… » (étape 1) ou « Enregistrement… » (étape 2), avec une roue. |
| Lien expiré ou déjà utilisé | « Ce lien a expiré ou a déjà servi. Demandez-en un nouveau. » + « Recevoir un nouveau lien ». |
| Trop de demandes | « Vous avez demandé trop de liens. Réessayez dans {n} minutes. » |
| Changement interrompu | « Le changement n'a pas pu se terminer, et ce lien a déjà servi. Demandez-en un nouveau. » + « Recevoir un nouveau lien ». |
| Même mot de passe qu'avant | Sous le champ : « Ce mot de passe est déjà le vôtre. Choisissez-en un autre. » Les deux champs sont vidés, et rien n'est changé ni fermé. On peut réessayer pendant 10 minutes sur la même page, sans nouveau lien ; après, ou si la page est rechargée : lien déjà utilisé [Demande du 2026-12-25]. |
| Mots de passe différents | Sous le champ de confirmation : « Les deux mots de passe ne sont pas identiques. » |
| Complet | Retour à la Connexion avec le message de succès. |

## Interactions

- **Clavier :** tout se fait au clavier. Tab avance dans l'ordre de lecture ; Échap ferme la fenêtre, le volet ou la palette ouverte ; Entrée envoie une question, Maj + Entrée va à la ligne ; Ctrl + K ouvre la palette de recherche ([S4](#touches-signature)). Un lien « Aller au contenu » apparaît au premier Tab.
- **Souris :** survol = indication seulement (jamais d'action cachée qui n'apparaît qu'au survol : les boutons Modifier et Supprimer sont toujours visibles).
- **Doigt :** zones de 44 × 44 px minimum sur téléphone ; aucun geste obligatoire (pas de « glisser pour supprimer »).
- **Retour du navigateur :** fonctionne partout (chaque écran et chaque conversation a son adresse).
- **Interdits partout :** défilement infini (on utilise « Afficher plus »), fenêtre par-dessus une fenêtre, action qui ne marche qu'au survol, copier-coller bloqué dans un champ, délai qui coupe sans prévenir.

## Accessibilité

**Norme retenue : WCAG 2.2 niveau AA** [Décision]. Règles concrètes pour ce produit :

| Règle | Application dans NexaMind AI |
|---|---|
| Contrastes (1.4.3, 1.4.11) | Tous les couples de couleurs de [DESIGN.md](DESIGN.md#colors) sont calculés : 4,5 pour 1 minimum pour le texte, 3 pour 1 pour les contours et icônes. |
| Couleur jamais seule (1.4.1) | « 🌐 Partagé », « 🔒 Personnel », pastille + « Prêt », « Erreur » : toujours icône ou pastille + mot. Les couleurs vives (vert, rouge) ne servent qu'aux pastilles ; le mot est écrit en teinte foncée. |
| Agrandissement et redistribution (1.4.4, 1.4.10) | Zoom à 200 % sans perte ; aucune barre de défilement horizontale à 320 px de large. |
| Clavier et focus visible (2.1.1, 2.4.7, 2.4.11) | Tout est utilisable au clavier ; anneau de focus indigo visible et jamais caché sous la barre du haut fixe (téléphone). Volet de menu fermé : retiré du parcours au clavier. |
| Délais réglables (2.2.1) | Avertissement 1 minute avant le verrouillage automatique de l'espace, avec « Rester ouvert ». |
| Taille des cibles (2.5.8) | 40 px de haut minimum sur ordinateur, 44 × 44 px sur téléphone (la norme demande 24 px). |
| Raccourcis clavier (2.1.4) | Le seul raccourci, Ctrl + K, utilise deux touches : il ne se déclenche pas par erreur en tapant. |
| Authentification accessible (3.3.8) | Copier-coller et gestionnaires de mots de passe autorisés pour le mot de passe et le code. |
| Libellés et erreurs (3.3.1, 3.3.2, 3.3.3) | Libellé visible sur chaque champ ; erreurs écrites, reliées au champ, avec la solution. |
| Langue (3.1.1) | Page déclarée en français (`lang="fr"`). |
| Titres et repères (1.3.1, 2.4.2, 2.4.6) | Un titre de page unique par écran (« Assistant — NexaMind AI ») ; titres hiérarchisés ; zones repérées (menu, contenu principal). |
| Annonces dynamiques (4.1.3) | Réponse de l'assistant, nombre de résultats, messages flottants, compte à rebours, minutes restantes du coffre : annoncés aux lecteurs d'écran sans déplacer le focus. |
| Mouvements (2.3.3) | Animations coupées si l'utilisateur a choisi « réduire les animations » dans son système. |
| Fenêtres | Le focus entre dans la fenêtre, y reste, et revient au bouton d'origine à la fermeture. |

**Vérification [Décision du 2026-12-22] :** chaque story est testée au clavier seul. Le lecteur d'écran (NVDA sur Windows, gratuit) est utilisé une fois à la fin de chaque sprint, et un outil automatique (Lighthouse ou axe, intégrés au navigateur) à la fin de chaque lot.

## Responsive

| Largeur | Nom | Comportement |
|---|---|---|
| ≥ 1024 px | Ordinateur | Barre latérale fixe à gauche. Tableau de bord en 2 colonnes. Assistant avec historique à droite. Volet de lecture de 480 px. Tableaux d'administration. |
| 768 – 1023 px | Tablette | Barre latérale rangée derrière le ☰ à droite. Tableau de bord en 2 colonnes pour les chiffres, 1 colonne pour les listes. Assistant : historique dans un volet. |
| < 768 px | Téléphone | Barre latérale rangée derrière le ☰ à droite. Une colonne. Volet de lecture en plein écran. Barre de question collée en bas de l'Assistant (au-dessus du clavier). Filtres de la Bibliothèque derrière un bouton « Filtres ». Tableaux transformés en cartes. Fenêtres en plein écran depuis le bas. |

Téléphone : consultation, questions, ouverture de l'espace et ajout d'un texte collé sont confortables ; l'ajout de fichiers marche aussi, mais l'usage principal reste l'ordinateur [Décision].

## Parcours clés

Les personnages viennent du PRD.

### Parcours 0 — Karim obtient sa première réponse en moins de 3 minutes (OKR-6)

1. Karim ouvre l'adresse de NexaMind AI : il arrive sur **Connexion**, clique « Créer un compte ».
2. Il remplit nom, e-mail, mot de passe → « Créer mon compte ».
3. **Tableau de bord**, encadré de bienvenue. Il clique sur la suggestion « Qui contacter pour un congé ? ».
4. L'**Assistant** s'ouvre, la réponse s'écrit en quelques secondes.
5. **Moment clé :** la réponse nomme la bonne personne et cite « Guide RH — Congés et absences » ; Karim a réussi sans aide, en moins de 3 minutes.

Échec : e-mail déjà utilisé → message sous le champ avec lien « Se connecter ». Assistant indisponible → « Réessayer », la question est conservée.

### Parcours 1 — Léa trouve une procédure pendant un appel client (UJ-1)

1. Léa est connectée ; elle tape dans la barre du **Tableau de bord** : « Comment facture-t-on un client indépendant ? » puis Entrée.
2. L'**Assistant** ouvre une nouvelle conversation ; « Je cherche dans les documents… » puis la réponse en 4 étapes.
3. Sous la réponse, la source « Procédure de facturation des indépendants » (catégorie Facturation).
4. **Moment clé :** elle clique la source ; le **volet de lecture** s'ouvre sur le passage utilisé, surligné, sous le résumé en 3 points : la réponse est confirmée en deux secondes, et elle répond au client sans le faire attendre.

Échec : rien trouvé → « Je n'ai pas trouvé cette information… » + lien vers la Bibliothèque.

### Parcours 2 — Karim, nouvel arrivant, découvre l'entreprise (UJ-2)

1. Karim crée son compte (parcours 0) et arrive sur le **Tableau de bord**.
2. Il pose des questions en langage courant : « Qui contacter pour un congé ? », puis « Comment se passe l'accueil d'un nouveau client ? ».
3. L'**Assistant** répond avec ses sources et, sous chaque réponse, propose **« À lire aussi »** : « Guide RH — Congés et absences », « Procédure d'accueil d'un nouveau client » [PRD CAP-8].
4. Il ouvre un document suggéré, puis se déconnecte en fin de journée.
5. Le lendemain, il se reconnecte : le bloc « Reprendre une conversation » du **Tableau de bord** affiche « Qui contacter pour un congé ? ».
6. **Moment clé :** il rouvre la conversation, pose une question de suite (« Et pour un arrêt maladie ? ») et l'assistant poursuit dans le même fil, sans qu'il ait eu à chercher ni à connaître le jargon interne [PRD CAP-9].

Échec : historique indisponible → message dans la colonne « Impossible de charger vos conversations. » + « Réessayer » ; une nouvelle conversation reste possible.

### Parcours 3 — Léa partage un compte rendu de réunion (UJ-3)

1. **Bibliothèque** → « + Ajouter un document » → « Coller un texte ». Elle colle ses notes (650 mots), titre « Réunion client Martin — 21 déc. ».
2. Visibilité : « Partagé avec toute l'équipe ».
3. « Générer le résumé » → 3 points proposés ; elle corrige un mot → « Valider le résumé ».
4. Catégorie « Comptes rendus », mots-clés « Martin », « relance » → « Ajouter le document ».
5. Page du document « ⏳ En préparation » → « ✓ Prêt » en moins d'une minute [PRD OKR-5].
6. **Moment clé :** un collègue demande à l'assistant « Où en est le client Martin ? » et reçoit le compte rendu en source.

Échec : résumé impossible → elle ajoute le document sans résumé.

### Parcours 4 — Léa range un dossier client dans son espace personnel (UJ-4)

1. Coffre de la barre latérale « Créer mon espace » → **Espace personnel**, état « À créer ».
2. Elle choisit son code, le confirme, coche « J'ai compris… » → « Créer mon espace ». Espace ouvert, vide.
3. « + Ajouter un dossier client » → fichier « Dossier client Dupont.pdf », visibilité Personnel déjà choisie → « Ajouter le document ».
4. À l'**Assistant** : « Quel est le budget du client Dupont ? » → réponse avec la source « 🔒 Personnel ».
5. Pendant ce temps, Karim pose la même question : « Je n'ai pas trouvé cette information… » [PRD OKR-4].
6. Léa part en réunion. Après 14 minutes sans activité, l'avertissement s'affiche ; sans réponse, l'espace se verrouille ; le coffre passe à « 🔒 Espace perso verrouillé ».
7. **Moment clé :** à son retour, elle saisit son code et retrouve tout ; personne d'autre n'a rien vu.

Échec : 5 codes faux → bloqué 15 minutes, avec l'heure de déblocage affichée.

### Parcours 5 — Léa a oublié son code

1. **Espace personnel** verrouillé → « Code oublié ? ».
2. Fenêtre d'explication (archivage 30 jours) → « Archiver et créer un nouvel espace ».
3. Création du nouveau code → nouvel espace vide.
4. Deux jours plus tard, le code lui revient ; elle le saisit dans l'écran de déverrouillage.
5. **Moment clé :** l'ancien espace s'ouvre avec le bandeau « Espace archivé, supprimé le {date} » ; ses dossiers sont intacts [PRD INV-9, INV-28, INV-29].

Ce parcours suppose l'archivage, construit à la fin d'E01 si le temps le permet. Avant cela, « Code oublié ? » explique que le code ne peut pas être récupéré ; l'espace reste verrouillé et rien n'est supprimé [Décision du 2026-12-21].

### Parcours 6 — Sophie, administratrice, entretient la plateforme (UJ-5)

1. Sophie se connecte ; la barre latérale affiche « Administration ».
2. **Ajouter un document** : « Procédure d'accueil des clients 2027 », partagé, catégorie « Procédures ».
3. **Administration › Documents partagés** : elle repère l'ancienne procédure (ajoutée par un collaborateur) → « ⋯ › Supprimer » → confirmation.
4. Elle filtre par catégorie, trouve un document mal classé → « Changer de catégorie ».
5. **Moment clé :** la bibliothèque est propre, et à aucun moment Sophie n'a vu d'espace personnel ni de document personnel d'un collaborateur [PRD INV-12].

### Parcours 7 — Thomas retrouve un document sans connaître son titre (CAP-7)

1. Thomas, collaborateur, ouvre la **Bibliothèque**, onglet « Documents partagés ».
2. Il tape « facturer un freelance » dans « Rechercher par le sens… » puis Entrée.
3. « 3 résultats pour « facturer un freelance » — classés par pertinence ». En tête : « Procédure de facturation des indépendants », avec l'extrait trouvé, alors que les mots « facturer » et « freelance » ne sont pas dans le titre [PRD CAP-7].
4. Il affine avec le filtre « Catégorie : Facturation » : la liste ne garde que les documents de cette catégorie [PRD CAP-4].
5. **Moment clé :** il ouvre le document et a sa réponse en quelques secondes, sans avoir eu à deviner le bon mot-clé.

Échec : aucun résultat → « Aucun document ne correspond à « {recherche} ». » avec « Effacer les filtres » et « Poser la question à l'assistant ».

### Parcours 8 — Léa a oublié son mot de passe (CAP-1, INV-30)

1. Sur la **Connexion**, Léa clique « Mot de passe oublié ? ».
2. Elle saisit son adresse e-mail → « Recevoir le lien ». Message : « Si un compte existe avec cette adresse, vous allez recevoir un e-mail. »
3. Elle ouvre l'e-mail et clique le lien → page « Nouveau mot de passe ».
4. Elle choisit un nouveau mot de passe et le confirme → « Enregistrer ».
5. **Moment clé :** de retour sur la Connexion, « Mot de passe modifié » ; elle se connecte en moins de 3 minutes, sans l'aide de personne. Son espace personnel reste verrouillé : elle l'ouvre avec son code habituel.

Échec : e-mail non reçu → elle regarde dans ses courriers indésirables, puis « Recevoir un nouveau lien » ; lien expiré → « Recevoir un nouveau lien ».

## Maquettes

Toutes les maquettes sont des pages web à ouvrir dans un navigateur, depuis [maquettes/index.html](maquettes/index.html). Elles servent à **voir** ; ce document et [DESIGN.md](DESIGN.md) restent la référence. Chaque maquette haute fidélité a, en haut, un outil pour changer d'état, de rôle, d'état de l'espace et passer de l'ordinateur au téléphone ; Ctrl + K y ouvre la palette. L'option « Petit téléphone (320 px) » sert à vérifier la contrainte C4.

| Maquette | Fidélité | Ce qu'on peut tester |
|---|---|---|
| [Tableau de bord](maquettes/tableau-de-bord.html) | Haute | Complet / nouvel utilisateur (Premiers pas) / chargement / erreur ; espace verrouillé, ouvert (coffre à minuterie) ou à créer ; collaborateur ou administrateur ; ordinateur ou téléphone |
| [Assistant](maquettes/assistant.html) | Haute | Réponse avec ligne de preuve et sources / recherche (constellation) / réponse interrompue / rien trouvé / réponse personnelle masquée / panne / chargement / nouvelle conversation ; volet de lecture avec passage surligné (source partagée ou personnelle) ; historique liste, chargement, vide, erreur ; espace ouvert ou verrouillé ; volet d'historique sur téléphone |
| [Bibliothèque](maquettes/bibliotheque.html) | Haute | Complet / résultats de recherche / aucun résultat / bibliothèque vide / chargement / erreur / document ajouté ; volet de lecture ; collaborateur ou administrateur |
| [Espace personnel](maquettes/espace-personnel.html) | Haute | **Interactive** : code de démonstration 482913, 5 essais puis blocage (INV-8), collage d'un code. États : à créer (et codes différents), verrouillé, vérification, code faux, vérification impossible, bloqué, code oublié (avant et avec l'archivage), ouvert, ouvert vide, avertissement avant verrouillage, espace archivé |
| [Écrans secondaires](maquettes/ecrans-secondaires.html) | Basse | Connexion, inscription, mot de passe oublié (2 étapes), document, ajout d'un document, administration (avec la barre latérale), chacun avec le tableau de ses états ; états communs (accès refusé, hors connexion, session expirée) |

## Décisions de l'atelier UX

Toutes validées par le porteur de projet le 2026-12-21, après la vérification BMAD. D17 à D19 viennent de la révision du planning (PRD v1.7) ; D20 à D25 de la fusion des versions A et B ; D26 et D27 de la revue du porteur de projet. D28 à D31 viennent de l'architecture, et D32 à D38 de sa vérification, validées le 2026-12-22. D39 à D43 viennent du découpage en epics, et D44 à D47 du contrôle de préparation, validés le même jour.

| # | Décision | Où elle s'applique |
|---|---|---|
| D1 | Une réponse qui utilise des documents personnels est masquée dans l'historique tant que l'espace est verrouillé (prolonge INV-5) | [Assistant](#écran-4--assistant) |
| D2 | Avertissement 1 minute avant le verrouillage automatique, avec « Rester ouvert » (WCAG, complète INV-7) | [Composants](#composants--comportements) |
| D3 | Le code personnel est créé à la première ouverture de l'espace, pas à l'inscription (OKR-6) | [Inscription](#écran-2--inscription), [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |
| D4 | Adresses des écrans (`/bibliotheque`, `/assistant`…), ajustables par le document d'architecture | [Architecture de l'information](#architecture-de-linformation) |
| D5 | Mot de passe de 8 à 64 caractères, avec une majuscule, une minuscule, un chiffre et un signe, sans accent ni trait d'union | [Inscription](#écran-2--inscription) |
| D6 | 5 mots-clés maximum par document | [Ajout](#écran-8--ajouter-ou-modifier-un-document) |
| D7 | Visibilité d'un document figée après l'ajout, dans les deux sens | [Ajout](#écran-8--ajouter-ou-modifier-un-document) |
| D8 | Catégorie non supprimable tant qu'elle contient des documents | [Administration](#écran-9--administration) |
| D9 | « Demander à l'assistant » depuis un document pré-remplit la question | [Document](#écran-7--document) |
| D10 | Pas de suppression ni de renommage des conversations dans le MVP | [Assistant](#écran-4--assistant) |
| D11 | Brouillon de question conservé si la session expire | [États communs](#états-communs) |
| D12 | Tests d'accessibilité : clavier à chaque story, NVDA à la fin de chaque sprint, Lighthouse ou axe à chaque lot (cadence revue le 2026-12-22) | [Accessibilité](#accessibilité) |
| D13 | Catégorie « Dossiers clients » créée d'office, réservée aux documents personnels, présélectionnée (rendue obligatoire par D32) | [Ajout](#écran-8--ajouter-ou-modifier-un-document), [Administration](#écran-9--administration) |
| D14 | Activité = clic, frappe ou défilement, signalés au serveur au plus une fois par minute | [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |
| D15 | Recherche séparée par onglet ; seul l'assistant mélange partagé et personnel | [Composants](#composants--comportements) |
| D16 | Téléphone : tout est possible, l'usage principal reste l'ordinateur | [Responsive](#responsive) |
| D17 | Mot de passe oublié : lien par e-mail seul, sans numéro de mobile (PRD v1.7, INV-30). Remplace la double vérification e-mail + SMS de la v1.6 | [Mot de passe oublié](#écran-10--mot-de-passe-oublié), [Inscription](#écran-2--inscription) |
| D18 | Code oublié : tant que l'archivage n'est pas construit (fin d'E01, si le temps le permet), un message explique que le code ne peut pas être récupéré ; rien n'est supprimé (PRD v1.7, INV-9) | [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel), [Parcours 5](#parcours-5--léa-a-oublié-son-code) |
| D19 | PDF : texte extrait dans le navigateur avant l'envoi ; un PDF sans texte est signalé tout de suite (PRD v1.7, OQ-3) | [Ajout](#écran-8--ajouter-ou-modifier-un-document) |
| D20 | Barre latérale à gauche avec le coffre personnel et le profil, à la place du menu horizontal ; ☰ à droite sur tablette et téléphone | [Navigation](#navigation) |
| D21 | Historique de l'assistant en colonne à droite du chat (comme les maquettes du formateur) | [Assistant](#écran-4--assistant) |
| D22 | Apparence de la version B : blanc et indigo ; bleu + globe pour le partagé, **ambre réservé au personnel** ; « En préparation » en gris-bleu neutre | [DESIGN.md](DESIGN.md#colors) |
| D23 | Texte de l'interface en 14 px, texte de lecture (réponses, documents) en 15 px | [DESIGN.md](DESIGN.md#typography) |
| D24 | Une source ou un titre de document ouvre d'abord le volet de lecture ; la page complète reste accessible par « Ouvrir la page du document » | [Composants](#composants--comportements), [Document](#écran-7--document) |
| D25 | La saisie du code se fait dans une fenêtre, par-dessus le contenu masqué ; la création du code reste une carte dans la page | [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |
| D26 | Les 7 touches signature S1 à S7 sont toutes retenues (S6 devient facultative : D40) | [Touches signature](#touches-signature) |
| D27 | Quatre contraintes impératives (C1 à C4) sont vérifiées dans tout le code produit avant d'accepter un lot | [Contraintes impératives](#contraintes-impératives) |
| D28 | 30 questions par jour et par personne, avec un message quand la limite est atteinte | [Assistant](#écran-4--assistant) |
| D29 | Texte d'un document limité à 500 000 caractères, avec un message au-delà | [Ajout](#écran-8--ajouter-ou-modifier-un-document) |
| D30 | Le code de l'espace personnel est demandé sur chaque appareil | [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |
| D31 | Le bouton « Arrêter » est gardé : il arrête vraiment l'IA et conserve le début de la réponse | [Assistant](#écran-4--assistant) |
| D32 | Un document personnel est toujours dans « Dossiers clients » ; un document partagé, jamais (PRD INV-31) | [Ajout](#écran-8--ajouter-ou-modifier-un-document) |
| D33 | Recherche par mots exacts si l'IA est en panne ou si une limite est atteinte (PRD INV-33) | [Bibliothèque](#écran-5--bibliothèque--documents-partagés) |
| D34 | Résumé limité aux 50 000 premiers caractères, et l'écran le dit | [Ajout](#écran-8--ajouter-ou-modifier-un-document), [Document](#écran-7--document) |
| D35 | Limites par personne (30 questions, 20 résumés, 30 préparations, 100 recherches par jour) et plafond pour toute l'application, chacun avec son message (PRD INV-34) | [Assistant](#écran-4--assistant), [Ajout](#écran-8--ajouter-ou-modifier-un-document), [Document](#écran-7--document) |
| D36 | Une source supprimée affiche « Document supprimé » ; la réponse reste (PRD INV-32) | [Composants](#composants--comportements) |
| D37 | Brouillon et derniers documents ouverts liés au compte, effacés à la déconnexion volontaire ; si la session expire, le brouillon est conservé | [États communs](#états-communs) |
| D38 | Une question fait 2 000 caractères au maximum, avec un message au-delà | [Composants](#composants--comportements) |
| D39 | L'application est d'abord complète sans IA ; les écrans ont une version en attendant | [Avant l'arrivée de l'IA](#avant-larrivée-de-lia) |
| D40 | Les nouveautés (S6), le bandeau hors connexion et l'accès à l'assistant depuis la palette, un document ou une recherche sont facultatifs | [Touches signature](#touches-signature), [États communs](#états-communs) |
| D41 | Une nouvelle visite commence après 30 minutes sans activité | [Touches signature](#touches-signature) |
| D42 | Un espace archivé s'ouvre en lecture seule ; aucun document ne peut être déplacé | [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |
| D43 | Un document ajouté avant l'IA est « À préparer », sans rouge et sans nouveau statut dans la base. Il se prépare avec « Réessayer », ou en groupe dans l'administration [modifié le 2026-12-30] | [Document](#écran-7--document) |
| D44 | Textes provisoires de la connexion avant l'IA ; lien « Mot de passe oublié ? » absent jusqu'à la story 1.8 | [Avant l'arrivée de l'IA](#avant-larrivée-de-lia) |
| D45 | Un utilisateur connecté qui ouvre l'inscription va au Tableau de bord | [Architecture de l'information](#architecture-de-linformation) |
| D46 | Espace verrouillé, la question et le titre d'une conversation personnelle sont masqués aussi (complète D1) | [Assistant](#écran-4--assistant), [Composants](#composants--comportements) |
| D47 | L'adresse d'un document personnel verrouillé demande le code à son propriétaire, sans titre ni nombre | [Document](#écran-7--document) |
| D48 | « Se déconnecter » ne ferme que l'appareil utilisé (2026-12-23) | [États communs](#états-communs) |
| D49 | Tous les documents cités sont affichés en source, 8 au maximum ; « À lire aussi » en propose 3 au maximum (2026-12-23) | [Composants](#composants--comportements) |
| D50 | Le blocage après 5 codes faux empêche les nouvelles ouvertures, sans refermer un espace déjà ouvert (2026-12-24) | [Mon espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |
| D51 | Créer un espace qui existe déjà : l'écran rappelle que le premier code reste le bon, sans ouvrir l'espace ni comparer les codes (2026-12-24) | [Mon espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |
| D52 | Pendant une panne, l'écran dit que l'essai a peut-être été compté, au lieu de promettre le contraire (2026-12-24) | [Mon espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |

## Vérification BMAD

Contrôle du 2026-12-21, refait après la révision du planning (PRD v1.7) puis après la fusion des versions A et B : chaque fonctionnalité du PRD a un écran et au moins un parcours.

| Fonctionnalité | Écran(s) | Parcours |
|---|---|---|
| CAP-1 Compte sécurisé | [Connexion](#écran-1--connexion), [Inscription](#écran-2--inscription), [Mot de passe oublié](#écran-10--mot-de-passe-oublié), bouton « Se déconnecter » de la barre latérale | Parcours 0, 2, 8 |
| CAP-2 Espace personnel protégé | [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel) | Parcours 4, 5 |
| CAP-3 Ajout de contenus | [Ajout](#écran-8--ajouter-ou-modifier-un-document) | Parcours 3, 4, 6 |
| CAP-4 Organisation et gestion | [Bibliothèque](#écran-5--bibliothèque--documents-partagés), [Document](#écran-7--document), [Ajout](#écran-8--ajouter-ou-modifier-un-document) | Parcours 3, 6, 7 |
| CAP-5 Résumé automatique | [Ajout](#écran-8--ajouter-ou-modifier-un-document), [Document](#écran-7--document) | Parcours 1, 3 |
| CAP-6 Préparation pour l'IA | Statuts dans [Bibliothèque](#écran-5--bibliothèque--documents-partagés) et [Document](#écran-7--document) | Parcours 3 |
| CAP-7 Recherche sémantique | [Bibliothèque](#écran-5--bibliothèque--documents-partagés) | Parcours 7 |
| CAP-8 Assistant RAG | [Assistant](#écran-4--assistant) | Parcours 0, 1, 2, 4 |
| CAP-9 Historique | [Assistant](#écran-4--assistant), [Tableau de bord](#écran-3--tableau-de-bord) | Parcours 2 |
| CAP-10 Tableau de bord | [Tableau de bord](#écran-3--tableau-de-bord) | Parcours 0, 1, 2 |
| CAP-11 Contenu de démonstration | Base pré-remplie visible dans [Bibliothèque](#écran-5--bibliothèque--documents-partagés) dès le premier compte | Parcours 0 |
| CAP-12 Administration | [Administration](#écran-9--administration) | Parcours 6 |

Les parcours UJ-1 à UJ-5 du PRD correspondent aux parcours 1, 2, 3, 4 et 6, sous leur nom d'origine.

## Hypothèses ouvertes

Aucune hypothèse ne reste ouverte. H1 et H2 sont gardées ici pour mémoire.

| # | Hypothèse | Pourquoi | Statut |
|---|---|---|---|
| H1 | L'adresse e-mail **n'est pas vérifiée à l'inscription**, pour garder une inscription rapide (OKR-6). Conséquence : une erreur de frappe empêchera plus tard la réinitialisation du mot de passe, et il faudra créer un nouveau compte. | Premier succès en moins de 3 minutes | Confirmée le 2026-12-22 |
| H2 | Valeurs de sécurité du mot de passe oublié : lien de 30 min à usage unique, 3 demandes de lien par heure, déconnexion de toutes les sessions. | Usages courants | Confirmée le 2026-12-22 ([AD-12](ARCHITECTURE.md#ad-12--mot-de-passe-oublié--un-lien-supabase-envoyé-par-resend)) |

## Questions ouvertes

| Question | Proposition | Qui tranche | Pour quand |
|---|---|---|---|
| **Code identique** : que faire si un nouveau code est identique à celui d'un espace archivé ? | À étudier : le refuser révélerait l'ancien code | Porteur de projet | Seulement si l'archivage est construit |
