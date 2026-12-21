---
name: NexaMind AI
status: final
updated: 2026-12-21
sources:
  - ../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md
  - DESIGN.md
  - "Atelier UX avec le porteur de projet, 2026-12-21"
  - "Vérification BMAD de l'UX, validée par le porteur de projet le 2026-12-21"
  - "Révision du planning, 2026-12-21 (PRD v1.7) : mot de passe oublié par e-mail seul, archivage en fin d'E01, PDF lu dans le navigateur"
---

# NexaMind AI — Expérience utilisateur (EXPERIENCE.md)

> **Qui lit ce document :** le porteur du projet, le jury et les assistants IA qui coderont les écrans.
> **Ce qu'il fixe :** l'organisation des écrans, ce que contient chacun, comment il réagit (vide, chargement, erreur, complet) et les parcours de bout en bout. L'apparence (couleurs, police, composants) est dans [DESIGN.md](DESIGN.md). **En cas de désaccord entre ce document et une maquette, ce document gagne.**

**D'où vient chaque choix ?** Mêmes étiquettes que le PRD : **[PRD]** repris du PRD validé (avec son code : INV-, CAP-, UJ-, OKR-), **[Décision]** choisi ou validé par le porteur de projet le 2026-12-21 (atelier UX, vérification BMAD, puis révision du planning). Deux hypothèses restent ouvertes, toutes deux sur le mot de passe oublié : voir [Hypothèses ouvertes](#hypothèses-ouvertes). Les points non tranchés sont dans [Questions ouvertes](#questions-ouvertes).

## Sommaire

- [Mots utiles](#mots-utiles)
- [Fondations](#fondations)
- [Architecture de l'information](#architecture-de-linformation) — la liste des écrans et leur adresse
- [Navigation](#navigation) — le menu
- [Ton et rédaction](#ton-et-rédaction) — comment l'application parle
- [Composants : comportements](#composants--comportements)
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
| **Maquette haute / basse fidélité** | Haute : l'écran tel qu'il sera, en couleurs et avec de vrais textes. Basse (fil de fer) : des blocs gris qui montrent seulement l'emplacement des éléments. |

## Fondations

- **Une application web responsive** [PRD] : pensée d'abord pour l'ordinateur (travail quotidien), entièrement utilisable sur téléphone (consultation, questions rapides). Pas d'application mobile à installer.
- **En français**, vouvoiement [Décision].
- **Accessibilité : WCAG 2.2 niveau AA** dès le départ [Décision] — détail dans [Accessibilité](#accessibilité).
- **Deux rôles** [PRD] : collaborateur et administrateur. L'interface d'un collaborateur ne montre **jamais** ce qu'il n'a pas le droit de faire (pas de bouton grisé) [PRD CAP-4].
- **Deux mondes de documents** [PRD] : les **documents partagés** (tout le monde les lit) et l'**espace personnel** (l'auteur seul, derrière un code à 6 chiffres). Le violet et l'icône 🔒 signalent toujours le personnel.
- **Le serveur décide, l'écran affiche** [PRD INV-21, INV-25] : l'interface masque ce qui est interdit pour le confort, mais la protection réelle est faite par la base de données et le serveur. Un écran ne doit jamais être la seule barrière.

## Architecture de l'information

| Écran | Adresse [Décision, ajustable par l'architecture] | Qui le voit | À quoi il sert | Maquette |
|---|---|---|---|---|
| Connexion | `/connexion` | Visiteur | Se connecter | [Basse fidélité](maquettes/ecrans-secondaires.html#connexion) |
| Inscription | `/inscription` | Visiteur | Créer un compte collaborateur | [Basse fidélité](maquettes/ecrans-secondaires.html#inscription) |
| Mot de passe oublié | `/mot-de-passe-oublie` | Visiteur | Choisir un nouveau mot de passe grâce au lien reçu par e-mail | [Basse fidélité](maquettes/ecrans-secondaires.html#mot-de-passe) |
| **Tableau de bord** | `/` | Connecté | Accueil : poser une question, voir les nouveautés | [**Haute fidélité**](maquettes/tableau-de-bord.html) |
| **Assistant** | `/assistant` et `/assistant/{id}` | Connecté | Converser avec l'IA ; historique | [**Haute fidélité**](maquettes/assistant.html) |
| **Bibliothèque — partagés** | `/bibliotheque` | Connecté | Lister, chercher, filtrer les documents partagés | [**Haute fidélité**](maquettes/bibliotheque.html) |
| **Bibliothèque — espace personnel** | `/bibliotheque/personnel` | Son propriétaire | Créer le code, ouvrir l'espace, gérer ses dossiers clients | [**Haute fidélité**](maquettes/bibliotheque.html) |
| Document | `/documents/{id}` | Selon les droits | Lire un document, son résumé, le modifier | [Basse fidélité](maquettes/ecrans-secondaires.html#document) |
| Ajouter / modifier un document | `/documents/nouveau`, `/documents/{id}/modifier` | Connecté (modifier : auteur ou administrateur) | Ajouter un fichier ou un texte, le classer, valider le résumé | [Basse fidélité](maquettes/ecrans-secondaires.html#ajout) |
| Administration | `/admin` | Administrateur | Tous les documents partagés, catégories, liste des utilisateurs | [Basse fidélité](maquettes/ecrans-secondaires.html#admin) |
| Page introuvable / accès refusé | — | Tous | Expliquer et ramener à l'accueil | — |

Règles :
- Un visiteur non connecté qui demande n'importe quelle adresse arrive sur **Connexion**, puis, une fois connecté, **revient à l'adresse demandée** [PRD INV-1].
- Un utilisateur connecté qui ouvre `/connexion` est envoyé au Tableau de bord.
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

**Choix du porteur de projet [Décision] :** menu **en haut** sur ordinateur, bouton **☰ à droite** sur tablette et téléphone.

| | Ordinateur (≥ 1024 px) | Tablette et téléphone (< 1024 px) |
|---|---|---|
| Gauche | Logo « NexaMind AI » (lien vers le Tableau de bord) | Logo |
| Milieu | Tableau de bord · Assistant · Bibliothèque · Administration *(administrateur seulement)* | — |
| Droite | Indicateur d'espace personnel · Avatar (menu : nom, rôle, « Se déconnecter ») | Indicateur d'espace (icône) · bouton ☰ |

**Panneau du menu ☰** : descend sous la barre, sur toute la largeur. Contenu : les liens (un par ligne, 48 px de haut, lien actif marqué), l'état de l'espace personnel avec son action (« Ouvrir mon espace » ou « Verrouiller »), le nom de l'utilisateur, « Se déconnecter ». Il se ferme par ✕, par la touche Échap, en touchant en dehors ou en choisissant un lien.

**Indicateur d'espace personnel** (toujours visible) :
- « 🔒 Espace verrouillé » → clic : va sur l'espace personnel (saisie du code).
- « 🔓 Espace ouvert » → clic : petit menu « Aller à mon espace » / « Verrouiller maintenant ».
- Espace jamais créé : « 🔒 Créer mon espace » → mène à la création du code.

**Dans la page Assistant**, une seconde navigation propre à l'écran : la liste des conversations (colonne de gauche sur ordinateur, bouton « Historique » sur téléphone).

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
| **Barre de question** | Tableau de bord, Assistant | Zone de texte qui s'agrandit jusqu'à 6 lignes. **Entrée** envoie, **Maj + Entrée** va à la ligne. Bouton « Envoyer » désactivé tant que le champ est vide. Au Tableau de bord, envoyer ouvre l'Assistant avec une nouvelle conversation. Sous la barre, une ligne indique la portée : « Réponses fondées sur les documents partagés » ou, espace ouvert, « … et sur votre espace personnel 🔓 » [PRD INV-16]. |
| **Réponse de l'assistant** | Assistant | Le texte s'affiche **au fur et à mesure** de sa rédaction [PRD OKR-3]. Sous la réponse : « Sources » (1 à 5 sources citées) puis, si utile, « À lire aussi » (2 ou 3 documents suggérés) [PRD CAP-8]. Bouton « Copier la réponse ». |
| **Source citée** | Assistant | Clic : ouvre le document dans un nouvel onglet. Source personnelle : marquée « 🔒 Personnel » [PRD INV-20] ; si l'espace s'est verrouillé entre-temps, le clic mène à la saisie du code. |
| **Liste des conversations** | Assistant | Groupée par « Aujourd'hui », « Hier », « Cette semaine », « Plus ancien ». Titre = début de la première question (50 caractères). Conversation active surlignée. Bouton « + Nouvelle conversation » en tête. |
| **Ligne de document** | Bibliothèque, Administration | Clic sur le titre : ouvre le document. Menu « ⋯ » (Modifier, Supprimer) **présent seulement** pour l'auteur et l'administrateur [PRD INV-10, INV-11]. |
| **Recherche** | Bibliothèque | **Portée [Décision] :** l'onglet « Documents partagés » cherche seulement dans les documents partagés ; l'onglet « Mon espace » cherche seulement dans les documents personnels (espace ouvert). Seul l'assistant mélange les deux, quand l'espace est ouvert [PRD INV-16]. Champ « Rechercher par le sens… ». La recherche part après Entrée ou clic sur la loupe (pas à chaque lettre). Les résultats sont classés « par pertinence », avec l'extrait le plus proche de la question. ✕ efface et revient à la liste [PRD CAP-7]. |
| **Filtres** | Bibliothèque | Liste déroulante « Catégorie » et case « Mes documents seulement ». Les filtres s'appliquent aussi aux résultats de recherche. Le nombre de résultats est annoncé aux lecteurs d'écran. |
| **Cases du code** | Espace personnel | 6 cases, une par chiffre ; le curseur avance tout seul ; Retour arrière recule ; **coller un code de 6 chiffres remplit les 6 cases** (règle WCAG : on ne bloque pas le copier-coller ni les gestionnaires de mots de passe). Validation automatique au 6ᵉ chiffre. Seuls les chiffres sont acceptés (clavier numérique sur téléphone). |
| **Indicateur d'espace** | Barre de menu | Voir [Navigation](#navigation). Se met à jour partout dès que l'espace s'ouvre ou se verrouille. |
| **Avertissement de verrouillage** | Partout, espace ouvert | **1 minute avant** le verrouillage automatique (après 14 min d'inactivité), une fenêtre : « Votre espace personnel va se verrouiller dans 60 secondes. » Boutons « Rester ouvert » (principal) et « Verrouiller maintenant ». Compte à rebours lu par les lecteurs d'écran toutes les 20 s. Règle WCAG « délai réglable » [Décision — complète PRD INV-7]. |
| **Fenêtre de confirmation** | Suppression, code oublié | Titre qui nomme l'objet, conséquence en une phrase, bouton d'action (rouge pour supprimer) et « Annuler ». Le focus va sur « Annuler » à l'ouverture. Échap = Annuler. |
| **Message flottant** | Partout | Confirme une action réussie (« Document ajouté »). Annoncé aux lecteurs d'écran. Jamais pour une erreur bloquante (celles-ci restent affichées dans la page). |
| **Statut de document** | Listes, page document | « ⏳ En préparation » → « ✓ Prêt » (mise à jour sans recharger la page) ou « ⚠ Erreur » avec la raison et « Réessayer » [PRD cycle de vie du document]. |

## États communs

Ces règles valent pour tous les écrans ; chaque écran précise ensuite son contenu.

| État | Traitement |
|---|---|
| **Chargement** (moins de 300 ms) | Rien ne s'affiche, pour éviter un clignotement. |
| **Chargement** (plus de 300 ms) | Squelettes qui reprennent la forme du contenu attendu. Le titre de la page et le menu restent visibles. Annonce « Chargement… » pour les lecteurs d'écran. |
| **Vide** | Icône, titre, une phrase d'explication, **une** action principale. Jamais une page blanche. |
| **Erreur de chargement** | Encadré rouge dans la zone concernée : « Impossible de charger {quoi}. Vérifiez votre connexion puis réessayez. » + bouton « Réessayer ». Le reste de la page continue de fonctionner. |
| **Hors connexion** | Bandeau ambre sous la barre de menu : « Vous êtes hors connexion. Vos actions reprendront dès le retour du réseau. » Les boutons d'envoi sont désactivés avec cette raison. |
| **Erreur de formulaire** | Message sous chaque champ fautif + résumé en haut du formulaire (« 2 champs à corriger ») qui reçoit le focus, avec des liens vers les champs. |
| **Accès refusé** | Pour un document partagé d'un autre : le bouton n'existe simplement pas. Pour une adresse interdite tapée à la main (le document personnel d'un autre, `/admin` pour un collaborateur) : page « Ce contenu n'existe pas ou ne vous est pas accessible. » + « Retour à l'accueil ». On ne révèle jamais qu'un document personnel existe [PRD INV-3]. |
| **Session expirée** | Retour à la Connexion avec « Votre session a expiré. Reconnectez-vous. » puis retour à la page en cours. Le brouillon de question en cours est conservé [Décision]. |
| **Déconnexion** | « Se déconnecter » ferme la session **et verrouille l'espace personnel**. Retour à la Connexion avec le message « Vous êtes déconnecté. » [Décision]. |
| **Action réussie** | Message flottant de confirmation (« Document ajouté », « Catégorie renommée », « Document supprimé »…). |
| **Complet** | L'écran normal décrit dans [Écrans](#écrans). |

## Écrans

### Écran 1 — Connexion

- **But :** entrer dans l'application en moins de 30 secondes.
- **Contenu :** logo et phrase d'accroche (« La mémoire de NexaWorks, à portée de question. ») ; champ « Adresse e-mail » ; champ « Mot de passe » avec bouton « Afficher » ; bouton principal « Se connecter » ; lien « Pas encore de compte ? Créer un compte ». Sur ordinateur, la page est en deux colonnes (formulaire à gauche, illustration et 3 promesses à droite) ; sur téléphone, une seule colonne.
- **Mot de passe oublié :** lien « Mot de passe oublié ? » sous le champ mot de passe, qui mène à l'[écran 10](#écran-10--mot-de-passe-oublié) [Décision, PRD INV-30].

| État | Ce qu'on voit |
|---|---|
| Vide | Formulaire vide, focus dans le champ e-mail. |
| Chargement | Bouton « Connexion… » avec roue, champs bloqués. |
| Erreur | Encadré au-dessus du formulaire : « Adresse e-mail ou mot de passe incorrect. » (sans dire lequel). Hors connexion : « Connexion impossible. Vérifiez votre réseau. » |
| Après déconnexion | Encadré d'information : « Vous êtes déconnecté. » |
| Après réinitialisation | Encadré de succès : « Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe. » |
| Complet | Redirection vers le Tableau de bord, ou vers l'adresse demandée au départ [PRD INV-1]. |

### Écran 2 — Inscription

- **But :** créer un compte collaborateur en moins d'1 minute [PRD CAP-1, OKR-6].
- **Contenu :** « Prénom et nom » ; « Adresse e-mail » ; « Mot de passe » (8 caractères minimum [Décision], avec indication en direct « ✓ 8 caractères ») ; bouton « Créer mon compte » ; lien « Déjà un compte ? Se connecter ». Aucun choix de rôle : tout nouveau compte est collaborateur [PRD INV-13].
- **Le code personnel n'est pas demandé ici** : il sera créé à la première ouverture de l'espace personnel, pour ne pas ralentir le premier succès [Décision].

| État | Ce qu'on voit |
|---|---|
| Vide | Formulaire vide, focus sur « Prénom et nom ». |
| Chargement | « Création… » avec roue. |
| Erreur | Sous le champ concerné : « Cette adresse e-mail a déjà un compte. Se connecter ? » ; « Le mot de passe doit contenir au moins 8 caractères. » |
| Complet | Tableau de bord, avec un encadré de bienvenue (voir écran 3, cas « nouvel utilisateur »). |

### Écran 3 — Tableau de bord

- **But :** en un coup d'œil, poser une question et voir ce qui est nouveau [PRD CAP-10, OKR-6]. Maquette : [tableau-de-bord.html](maquettes/tableau-de-bord.html).
- **Contenu, de haut en bas :**
  1. « Bonjour {prénom} » (`display`) et la date du jour.
  2. **Grande barre de question** : « Posez votre question à l'assistant… » + 3 suggestions cliquables (ex. « Comment facture-t-on un client indépendant ? », « Qui contacter pour un congé ? », « Quelles sont les étapes d'accueil d'un nouveau client ? »).
  3. **3 chiffres simples** : documents partagés (« 18 documents »), mes conversations (« 7 conversations »), mes documents personnels (affiché « — » et « Espace verrouillé » tant que l'espace est fermé [PRD INV-5]).
  4. **Derniers documents partagés** : les 5 plus récents (titre, catégorie, auteur, date) + « Voir toute la bibliothèque ».
  5. **Reprendre une conversation** : les 3 dernières + « Voir l'historique ».
  6. **Carte « Mon espace personnel »** : état (verrouillé / ouvert / à créer) et action.
- **Administrateur :** même page + carte « Administration » (nombre d'utilisateurs, nombre de catégories, lien). Aucun chiffre sur les espaces personnels des autres [PRD INV-12].
- **Mise en page :** ordinateur : barre de question pleine largeur, puis 3 chiffres en ligne, puis 2 colonnes (derniers documents à gauche, conversations + espace à droite). Téléphone : tout en une colonne, dans l'ordre ci-dessus.

| État | Ce qu'on voit |
|---|---|
| Vide (nouvel utilisateur) | Encadré de bienvenue : « Bienvenue Karim ! Posez votre première question : l'assistant répond à partir des documents de NexaWorks et cite ses sources. » La zone conversations dit « Pas encore de conversation » avec les suggestions de questions. Les documents partagés sont déjà là (base pré-remplie [PRD CAP-11]). |
| Chargement | Le bonjour et la barre de question sont **utilisables tout de suite** ; chiffres et listes en squelettes. |
| Erreur | Chaque bloc échoue séparément : « Impossible de charger les derniers documents. » + « Réessayer ». La barre de question reste utilisable. |
| Complet | Comme décrit ci-dessus. |

### Écran 4 — Assistant

- **But :** obtenir une réponse juste et sourcée, et retrouver ses échanges [PRD CAP-8, CAP-9]. Maquette : [assistant.html](maquettes/assistant.html).
- **Mise en page :**
  - Ordinateur : colonne de gauche (280 px) = historique ; zone principale = fil de la conversation (largeur de lecture max. 760 px) et barre de question collée en bas.
  - Téléphone : le fil prend tout l'écran ; en haut, bouton « Historique » (ouvre la liste en panneau) et bouton « + Nouvelle ».
- **Contenu du fil :** questions (bulles bleu nuit à droite), réponses (bulles blanches à gauche), et sous chaque réponse :
  - **Sources** : cartes cliquables (titre, catégorie, « 🔒 Personnel » s'il y a lieu) [PRD INV-19, INV-20] ;
  - **À lire aussi** : 2 ou 3 documents suggérés (surtout utile au nouvel arrivant) [PRD CAP-8] ;
  - action « Copier ».
- **Portée affichée sous la barre de question** : « Réponses fondées uniquement sur les documents de NexaWorks. » + selon l'espace : « Votre espace personnel est verrouillé : vos dossiers clients ne sont pas utilisés. [Ouvrir mon espace] » ou « 🔓 Vos documents personnels sont aussi utilisés. » [PRD INV-16].

| État | Ce qu'on voit |
|---|---|
| Vide (nouvelle conversation) | Symbole NexaMind, « Que voulez-vous savoir ? », phrase « Je réponds à partir des documents de NexaWorks, et je cite toujours mes sources. », 4 suggestions de questions cliquables. |
| Chargement (question envoyée) | La question apparaît aussitôt ; dessous, « Je cherche dans les documents… » avec 3 points animés ; puis le texte s'écrit au fil de l'eau. Bouton « Arrêter » à la place d'« Envoyer ». Annonce lecteur d'écran : « Réponse en cours » puis « Réponse terminée » (pas de lecture mot à mot). |
| Chargement (ouverture d'une ancienne conversation) | Squelettes de bulles. |
| **Pas de réponse dans les documents** | Réponse normale de l'assistant : « Je n'ai pas trouvé cette information dans les documents de NexaWorks. » + « Essayez de reformuler, ou consultez la bibliothèque. » Pas de rangée Sources [PRD INV-18, OKR-2]. Ce n'est **pas** une erreur : pas de rouge. |
| Erreur (service d'IA en panne ou plus de 30 s) | Encadré rouge à la place de la réponse : « L'assistant est indisponible pour le moment. Votre question est conservée. » + « Réessayer » [PRD INV-27]. |
| Erreur (historique) | Dans la colonne : « Impossible de charger vos conversations. » + « Réessayer ». Le fil reste utilisable. |
| Historique vide | « Vos conversations apparaîtront ici. » |
| Chargement de l'historique | 5 squelettes de lignes dans la colonne ; le fil reste utilisable. |
| Réponse interrompue | Après « Arrêter » : le début de la réponse reste affiché, suivi de la mention « Réponse interrompue » et d'un bouton « Réessayer ». Pas de rangée Sources si la réponse n'est pas terminée. |
| Réponses personnelles, espace verrouillé | Dans une ancienne conversation, une réponse qui a utilisé des documents personnels est masquée : « 🔒 Cette réponse utilise des documents de votre espace personnel. Ouvrez votre espace pour l'afficher. » [Décision — prolonge PRD INV-5]. |
| Complet | Fil de questions et réponses sourcées ; on peut poursuivre la conversation [PRD CAP-9]. |

### Écran 5 — Bibliothèque : documents partagés

- **But :** trouver, consulter et gérer les documents partagés [PRD CAP-3, CAP-4, CAP-7]. Maquette : [bibliotheque.html](maquettes/bibliotheque.html).
- **Contenu :** titre « Bibliothèque » ; deux onglets **« Documents partagés (18) »** et **« 🔒 Mon espace personnel »** ; bouton principal « + Ajouter un document » ; champ « Rechercher par le sens… » ; filtres « Catégorie » et « Mes documents seulement » ; liste des documents (voir [Ligne de document](DESIGN.md#components)), triés du plus récent au plus ancien, 20 par page avec « Afficher plus ».
- **Résultats de recherche :** « 5 résultats pour « facturer un freelance » — classés par pertinence », chaque résultat montre l'extrait trouvé. Lien « Poser plutôt la question à l'assistant ».
- **Droits :** menu « ⋯ » uniquement sur ses propres documents (collaborateur) ou sur tous (administrateur).

| État | Ce qu'on voit |
|---|---|
| Vide (bibliothèque vide, cas théorique) | « La bibliothèque est vide. Ajoutez le premier document de l'équipe. » + « Ajouter un document ». |
| Vide (filtre ou recherche sans résultat) | « Aucun document ne correspond à « {recherche} ». » + « Effacer les filtres » + « Poser la question à l'assistant ». |
| Chargement | 6 lignes squelettes. |
| Erreur | « Impossible de charger la bibliothèque. » + « Réessayer ». |
| Complet | Liste paginée, statuts à jour. |

### Écran 6 — Bibliothèque : mon espace personnel

- **But :** ranger ses dossiers clients à l'abri [PRD CAP-2, UJ-4]. Maquette : [bibliotheque.html](maquettes/bibliotheque.html) (onglet « Mon espace personnel »).
- **Ses états propres** (en plus des états communs) :

| État de l'espace | Ce qu'on voit |
|---|---|
| **À créer** (premier accès) | « Créez votre code personnel ». Explication : « Ce code à 6 chiffres protège vos dossiers clients. Il est **unique, non modifiable et non récupérable**. » Conseil : « Évitez votre date de naissance ou 123456. » 6 cases, puis « Confirmez votre code » (6 cases). Case à cocher « J'ai compris que ce code ne pourra être ni changé ni récupéré » obligatoire. Bouton « Créer mon espace », **inactif tant que les deux codes ne sont pas complets et la case cochée** (la raison est écrite sous le bouton) [PRD INV-24, risques]. Si les deux codes diffèrent : « Les deux codes ne sont pas identiques. » |
| **Verrouillé** | Grande carte centrée : cadenas violet, « Votre espace personnel est verrouillé », « Saisissez votre code à 6 chiffres. », les 6 cases, bouton « Ouvrir mon espace », lien « Code oublié ? ». Aucun titre ni nombre de documents personnels n'est visible [PRD INV-5]. |
| Vérification | Les cases sont bloquées, « Vérification… ». |
| **Code faux** | Cases en rouge, secousse légère (supprimée si animations réduites), « Code incorrect. Il vous reste {n} essais. » Les cases se vident, focus sur la première [PRD INV-8]. |
| **Vérification impossible** | Le serveur ne répond pas : « Impossible de vérifier votre code. Réessayez. » Les cases gardent le code. **Cet échec ne compte pas comme un essai raté** [Décision]. |
| **Bloqué** (5 erreurs) | « Trop d'essais. Votre espace est bloqué jusqu'à {heure} (15 minutes). » Cases désactivées. Le lien « Code oublié ? » reste disponible [PRD INV-8]. |
| **Ouvert — complet** | Bandeau violet : « 🔓 Espace ouvert · Il se verrouille après 15 minutes sans activité. » + « Verrouiller maintenant ». Puis la liste de ses documents personnels (même présentation que les partagés, avec badge « 🔒 Personnel »), recherche et filtres, « + Ajouter un dossier client » [PRD INV-7]. |
| **Ouvert — vide** | « Votre espace est prêt. Ajoutez votre premier dossier client : il ne sera visible que par vous. » + « Ajouter un dossier client ». |
| **Code oublié** | Fenêtre : « Code oublié ? Votre espace actuel va être **archivé** (pas supprimé). Vous créerez un nouvel espace vide avec un nouveau code. Pendant 30 jours, vous pourrez rouvrir l'ancien espace en saisissant l'ancien code. Ensuite, il sera supprimé définitivement. » Boutons « Archiver et créer un nouvel espace » / « Annuler » [PRD INV-9, INV-29]. *Construit à la fin d'E01, si le temps le permet.* |
| **Code oublié — avant l'archivage** | Tant que l'archivage n'est pas construit [Décision du 2026-12-21, PRD INV-9] : fenêtre « Code oublié ? Votre code ne peut pas être récupéré. Votre espace reste verrouillé et vos documents ne sont pas perdus. Vous pouvez continuer à utiliser la bibliothèque partagée et l'assistant. » Bouton « J'ai compris ». Rien n'est supprimé. |
| **Espace archivé ouvert** *(avec l'archivage)* | Si l'utilisateur saisit le code d'un espace archivé, celui-ci s'ouvre [PRD INV-28], avec un bandeau ambre : « Vous consultez un espace archivé. Il sera supprimé définitivement le {date}. » |
| Archive expirée *(avec l'archivage)* | Le code d'un espace archivé déjà supprimé (plus de 30 jours) est traité comme un code incorrect : « Code incorrect. Il vous reste {n} essais. » [PRD INV-29]. |

- **Règle du verrouillage :** l'inactivité se mesure sur le serveur [PRD INV-25] ; l'avertissement 1 minute avant est décrit dans [Composants](#composants--comportements). Au verrouillage, tout document personnel affiché est masqué immédiatement et l'écran revient à « Verrouillé ».
- **Ce qui compte comme activité [Décision] :** tout clic, toute frappe au clavier et tout défilement dans l'application. L'application le signale au serveur au plus une fois par minute. Ainsi, l'espace ne se ferme pas pendant que l'utilisateur rédige un long document.
- **Déconnexion :** elle verrouille l'espace immédiatement [Décision].

### Écran 7 — Document

- **But :** lire un document et vérifier une source [PRD UJ-1]. Maquette : [basse fidélité](maquettes/ecrans-secondaires.html#document).
- **Contenu :** fil d'Ariane (« Bibliothèque › Facturation ») ; titre ; badges catégorie, « 🔒 Personnel » s'il y a lieu, statut ; auteur, date d'ajout, « Modifié par {nom} le {date} » s'il y a lieu (utile quand l'administratrice modifie le document d'un collègue [PRD UJ-5]), format ; mots-clés ; encadré **« Résumé en 3 points »** (si le document fait plus de 300 mots) [PRD CAP-5] ; le contenu complet (texte affiché dans la page ; pour un PDF, le texte extrait + « Télécharger le PDF ») ; actions : « Demander à l'assistant » (ouvre l'Assistant avec la question « À propos de « {titre} » : » pré-remplie [Décision]), et pour qui a le droit : « Modifier », « Supprimer ».

| État | Ce qu'on voit |
|---|---|
| Chargement | Squelette du titre et de 8 lignes de texte. |
| En préparation | Bandeau ambre : « Préparation en cours… Ce document sera interrogeable par l'assistant dans moins d'une minute. » Le contenu est déjà lisible [PRD OKR-5]. |
| Erreur de préparation | Bandeau rouge : « Ce document n'a pas pu être préparé : {raison}. » + « Réessayer » ou « Remplacer le fichier » (auteur et administrateur). |
| Introuvable / interdit | Page « Ce contenu n'existe pas ou ne vous est pas accessible. » |
| Personnel, espace verrouillé | Redirection vers la saisie du code, puis retour au document. |
| Complet | Comme décrit ci-dessus. |

### Écran 8 — Ajouter ou modifier un document

- **But :** verser un contenu en moins d'une minute [PRD CAP-3, CAP-5, UJ-3]. Maquette : [basse fidélité](maquettes/ecrans-secondaires.html#ajout).
- **Étapes sur une seule page**, dans l'ordre du parcours UJ-3 :
  1. **Contenu** — choix « Importer un fichier » (glisser-déposer ou « Choisir un fichier » ; PDF, TXT ou Markdown ; 20 Mo max.) ou « Coller un texte » (grande zone de texte) ; champ « Titre » (pré-rempli avec le nom du fichier).
  2. **Visibilité** — « Partagé avec toute l'équipe » ou « 🔒 Personnel (dossier client) ». Si l'espace est verrouillé, choisir « Personnel » demande le code dans une fenêtre. Arrivé depuis l'espace personnel, « Personnel » est déjà choisi.
  3. **Résumé** — si le texte dépasse 300 mots, bouton « Générer le résumé » puis encadré « Résumé proposé en 3 points » modifiable, avec « Valider le résumé » ou « Régénérer ». Moins de 300 mots : étape masquée [PRD CAP-5].
  4. **Classement** — « Catégorie » (obligatoire, liste gérée par l'administrateur ; pour un document personnel, la catégorie **« Dossiers clients »** est déjà choisie [Décision]) ; « Mots-clés » (on tape puis Entrée, chaque mot devient une étiquette supprimable ; 5 max. [Décision]).
  5. Bouton principal « Ajouter le document » (« Enregistrer les modifications » en modification) ; « Annuler ».
- **Lecture d'un PDF [Décision du 2026-12-21, PRD OQ-3] :** dès que le fichier est choisi, son texte est extrait **dans le navigateur**, avant tout envoi. Seul ce texte propre part vers le serveur, avec le fichier d'origine (gardé pour la consultation). Un PDF sans texte lisible est donc signalé tout de suite, sans attendre l'envoi.
- **Après l'ajout :** page du document en « En préparation », message flottant « Document ajouté ».
- **Modification :** mêmes champs pré-remplis. **La visibilité ne peut pas être changée** après l'ajout : texte « Un document personnel ne peut jamais être partagé. » [PRD INV-4 ; Décision pour le sens partagé → personnel]. Le contenu se change par « Remplacer le fichier » (fichier) ou en modifiant la zone de texte (texte collé) [Décision]. Si le contenu change et dépasse 300 mots, un nouveau résumé est proposé à valider [PRD CAP-5]. Enregistrer relance la préparation [PRD CAP-6, INV-26].
- **Brouillon protégé [Décision] :** si l'espace personnel se verrouille pendant la rédaction d'un document personnel, le formulaire est conservé ; après la saisie du code, l'utilisateur reprend où il en était.
- **Quitter sans enregistrer :** si le formulaire contient des changements, une fenêtre demande « Quitter sans enregistrer ? Vos modifications seront perdues. » → « Quitter » / « Rester sur la page ».

| État | Ce qu'on voit |
|---|---|
| Vide | Formulaire vide, « Importer un fichier » sélectionné. |
| Chargement (lecture du PDF) | Sous le fichier : « Lecture du PDF… page {n} sur {total} » ; « Ajouter le document » désactivé. |
| Chargement (envoi du fichier) | Barre de progression « Envoi… 45 % » ; « Ajouter le document » désactivé. |
| Chargement (résumé) | « Rédaction du résumé… » dans l'encadré (squelette de 3 lignes). |
| Erreurs | Format refusé : « Ce format n'est pas accepté. Choisissez un fichier PDF, TXT ou Markdown. » · Trop lourd : « Ce fichier dépasse 20 Mo. » · PDF scanné : « Ce PDF ne contient pas de texte lisible (c'est sans doute une image scannée). Ajoutez un PDF texte ou collez le texte. » [PRD OQ-3] · PDF illisible (abîmé ou protégé par un mot de passe) : « Ce PDF n'a pas pu être lu. Vérifiez qu'il s'ouvre sur votre ordinateur, ou collez le texte. » · Texte collé vide : « Le texte est vide. Collez le contenu à ajouter. » · Champs manquants : « Choisissez une catégorie. » · Espace bloqué (5 erreurs) : l'option « Personnel » est inactive, avec « Votre espace est bloqué jusqu'à {heure}. » · Résumé impossible : « Le résumé n'a pas pu être généré. Vous pouvez ajouter le document sans résumé ou réessayer. » |
| Complet | Document ajouté, redirection vers sa page. |

**Supprimer un document** (depuis la liste, la page du document ou l'administration) : fenêtre « Supprimer « {titre} » ? Il disparaîtra de la bibliothèque et ne sera plus utilisé par l'assistant. Cette action est définitive. » → « Supprimer » (rouge) / « Annuler ». Puis message « Document supprimé » [PRD INV-26].

### Écran 9 — Administration

- **But :** garder la base propre [PRD CAP-12, UJ-5]. Réservé à l'administrateur. Maquette : [basse fidélité](maquettes/ecrans-secondaires.html#admin).
- **Trois onglets :**
  - **Documents partagés** : tous les documents partagés, quel que soit l'auteur ; colonnes titre, catégorie, auteur, date, statut ; recherche, filtre par catégorie et par statut (pratique pour repérer les « ⚠ Erreur ») ; actions Modifier, Supprimer, Changer de catégorie. **Changer de catégorie** ouvre une petite fenêtre : liste des catégories, « Enregistrer » / « Annuler », puis le message « Catégorie modifiée ».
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
  1. **Votre adresse e-mail** — champ « Adresse e-mail » ; bouton « Recevoir le lien ». Ensuite, toujours le même message, que le compte existe ou non (pour ne pas révéler qui a un compte) : « Si un compte existe avec cette adresse, vous allez recevoir un e-mail. Le lien est valable 30 minutes. Pensez à regarder dans vos courriers indésirables. »
  2. **Nouveau mot de passe** (page ouverte par le lien de l'e-mail) — « Nouveau mot de passe » et « Confirmez le mot de passe » (8 caractères minimum) ; bouton « Enregistrer ». Puis retour à la Connexion avec « Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe. »
- **Important :** changer de mot de passe **ne rouvre pas l'espace personnel**. Son code à 6 chiffres reste non récupérable ; s'il est oublié aussi, c'est le cas « Code oublié » de l'[écran 6](#écran-6--bibliothèque--mon-espace-personnel) [PRD INV-24, INV-30]. Texte affiché à l'étape 2 : « Votre code d'espace personnel ne change pas. »
- **Valeurs de sécurité [Hypothèse] :** lien valable 30 minutes et utilisable une seule fois ; 3 demandes de lien maximum par heure ; les autres sessions ouvertes sont déconnectées après le changement.

| État | Ce qu'on voit |
|---|---|
| Vide | Étape 1, focus dans le champ e-mail. |
| Chargement | Bouton « Envoi… » (étape 1) ou « Enregistrement… » (étape 2), avec une roue. |
| Lien expiré ou déjà utilisé | « Ce lien a expiré ou a déjà servi. Demandez-en un nouveau. » + « Recevoir un nouveau lien ». |
| Trop de demandes | « Vous avez demandé trop de liens. Réessayez dans {n} minutes. » |
| Mots de passe différents | Sous le champ de confirmation : « Les deux mots de passe ne sont pas identiques. » |
| Complet | Retour à la Connexion avec le message de succès. |

## Interactions

- **Clavier :** tout se fait au clavier. Tab avance dans l'ordre de lecture ; Échap ferme la fenêtre ou le panneau ouvert ; Entrée envoie une question, Maj + Entrée va à la ligne. Un lien « Aller au contenu » apparaît au premier Tab.
- **Souris :** survol = indication seulement (jamais d'action cachée qui n'apparaît qu'au survol : le menu « ⋯ » est toujours visible).
- **Doigt :** zones de 44 × 44 px minimum ; aucun geste obligatoire (pas de « glisser pour supprimer »).
- **Retour du navigateur :** fonctionne partout (chaque écran et chaque conversation a son adresse).
- **Interdits partout :** défilement infini (on utilise « Afficher plus »), fenêtre par-dessus une fenêtre, action qui ne marche qu'au survol, copier-coller bloqué dans un champ, délai qui coupe sans prévenir.

## Accessibilité

**Norme retenue : WCAG 2.2 niveau AA** [Décision]. Règles concrètes pour ce produit :

| Règle | Application dans NexaMind AI |
|---|---|
| Contrastes (1.4.3, 1.4.11) | Tous les couples de couleurs de [DESIGN.md](DESIGN.md#colors) sont calculés : 4,5 pour 1 minimum pour le texte, 3 pour 1 pour les contours et icônes. |
| Couleur jamais seule (1.4.1) | « 🔒 Personnel », « ✓ Prêt », « ⚠ Erreur » : toujours icône + mot. |
| Agrandissement et redistribution (1.4.4, 1.4.10) | Zoom à 200 % sans perte ; aucune barre de défilement horizontale à 320 px de large. |
| Clavier et focus visible (2.1.1, 2.4.7, 2.4.11) | Tout est utilisable au clavier ; anneau de focus visible et jamais caché sous la barre de menu fixe. |
| Délais réglables (2.2.1) | Avertissement 1 minute avant le verrouillage automatique de l'espace, avec « Rester ouvert ». |
| Taille des cibles (2.5.8) | 44 × 44 px minimum. |
| Authentification accessible (3.3.8) | Copier-coller et gestionnaires de mots de passe autorisés pour le mot de passe et le code. |
| Libellés et erreurs (3.3.1, 3.3.2, 3.3.3) | Libellé visible sur chaque champ ; erreurs écrites, reliées au champ, avec la solution. |
| Langue (3.1.1) | Page déclarée en français (`lang="fr"`). |
| Titres et repères (1.3.1, 2.4.2, 2.4.6) | Un titre de page unique par écran (« Assistant — NexaMind AI ») ; titres hiérarchisés ; zones repérées (menu, contenu principal). |
| Annonces dynamiques (4.1.3) | Réponse de l'assistant, nombre de résultats, messages flottants, compte à rebours : annoncés aux lecteurs d'écran sans déplacer le focus. |
| Mouvements (2.3.3) | Animations coupées si l'utilisateur a choisi « réduire les animations » dans son système. |
| Fenêtres | Le focus entre dans la fenêtre, y reste, et revient au bouton d'origine à la fermeture. |

**Vérification :** chaque lot est testé au clavier seul, avec un lecteur d'écran (NVDA sur Windows, gratuit) et un outil automatique (Lighthouse ou axe, intégrés au navigateur) [Décision].

## Responsive

| Largeur | Nom | Comportement |
|---|---|---|
| ≥ 1024 px | Ordinateur | Menu horizontal. Tableau de bord en 2 colonnes. Assistant avec historique à gauche. Tableaux d'administration. |
| 768 – 1023 px | Tablette | Menu ☰ à droite. Tableau de bord en 2 colonnes pour les chiffres, 1 colonne pour les listes. Assistant : historique dans un panneau. |
| < 768 px | Téléphone | Menu ☰ à droite. Une colonne. Barre de question collée en bas de l'Assistant (au-dessus du clavier). Filtres de la Bibliothèque derrière un bouton « Filtres ». Tableaux transformés en cartes. Fenêtres en plein écran depuis le bas. |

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
4. **Moment clé :** elle clique la source, le **Document** s'ouvre dans un nouvel onglet, le résumé en 3 points confirme la réponse ; elle répond au client sans le faire attendre.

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

1. Indicateur « 🔒 Créer mon espace » → **Espace personnel**, état « À créer ».
2. Elle choisit son code, le confirme, coche « J'ai compris… » → « Créer mon espace ». Espace ouvert, vide.
3. « + Ajouter un dossier client » → fichier « Dossier client Dupont.pdf », visibilité Personnel déjà choisie → « Ajouter le document ».
4. À l'**Assistant** : « Quel est le budget du client Dupont ? » → réponse avec la source « 🔒 Personnel ».
5. Pendant ce temps, Karim pose la même question : « Je n'ai pas trouvé cette information… » [PRD OKR-4].
6. Léa part en réunion. Après 14 minutes sans activité, l'avertissement s'affiche ; sans réponse, l'espace se verrouille ; l'indicateur passe à « 🔒 Espace verrouillé ».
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

1. Sophie se connecte ; le menu affiche « Administration ».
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

Toutes les maquettes sont des pages web à ouvrir dans un navigateur, depuis [maquettes/index.html](maquettes/index.html). Elles servent à **voir** ; ce document et [DESIGN.md](DESIGN.md) restent la référence.

| Maquette | Fidélité | Ce qu'on peut tester |
|---|---|---|
| [Tableau de bord](maquettes/tableau-de-bord.html) | Haute | États complet / vide (nouvel utilisateur) / chargement / erreur ; collaborateur ou administrateur ; ordinateur ou téléphone ; menu ☰ |
| [Assistant](maquettes/assistant.html) | Haute | Complet (avec source 🔒 Personnel) / vide / chargement / réponse interrompue / « je ne trouve pas » / erreur ; espace ouvert ou verrouillé ; ordinateur ou téléphone |
| [Bibliothèque et espace personnel](maquettes/bibliotheque.html) | Haute | Onglets partagés / personnel ; états de la liste ; états de l'espace (à créer, verrouillé, code faux, bloqué, ouvert, vide) ; avertissement de verrouillage ; ordinateur ou téléphone |
| [Écrans secondaires](maquettes/ecrans-secondaires.html) | Basse | Connexion, inscription, mot de passe oublié (2 étapes), document, ajout d'un document, administration |

## Décisions de l'atelier UX

Toutes validées par le porteur de projet le 2026-12-21, après la vérification BMAD. D17 à D19 viennent de la révision du planning (PRD v1.7).

| # | Décision | Où elle s'applique |
|---|---|---|
| D1 | Une réponse qui utilise des documents personnels est masquée dans l'historique tant que l'espace est verrouillé (prolonge INV-5) | [Assistant](#écran-4--assistant) |
| D2 | Avertissement 1 minute avant le verrouillage automatique, avec « Rester ouvert » (WCAG, complète INV-7) | [Composants](#composants--comportements) |
| D3 | Le code personnel est créé à la première ouverture de l'espace, pas à l'inscription (OKR-6) | [Inscription](#écran-2--inscription), [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |
| D4 | Adresses des écrans (`/bibliotheque`, `/assistant`…), ajustables par le document d'architecture | [Architecture de l'information](#architecture-de-linformation) |
| D5 | Mot de passe de 8 caractères minimum | [Inscription](#écran-2--inscription) |
| D6 | 5 mots-clés maximum par document | [Ajout](#écran-8--ajouter-ou-modifier-un-document) |
| D7 | Visibilité d'un document figée après l'ajout, dans les deux sens | [Ajout](#écran-8--ajouter-ou-modifier-un-document) |
| D8 | Catégorie non supprimable tant qu'elle contient des documents | [Administration](#écran-9--administration) |
| D9 | « Demander à l'assistant » depuis un document pré-remplit la question | [Document](#écran-7--document) |
| D10 | Pas de suppression ni de renommage des conversations dans le MVP | [Assistant](#écran-4--assistant) |
| D11 | Brouillon de question conservé si la session expire | [États communs](#états-communs) |
| D12 | Tests d'accessibilité au clavier, avec NVDA et avec Lighthouse ou axe, à chaque lot | [Accessibilité](#accessibilité) |
| D13 | Catégorie « Dossiers clients » créée d'office, réservée aux documents personnels, présélectionnée | [Ajout](#écran-8--ajouter-ou-modifier-un-document), [Administration](#écran-9--administration) |
| D14 | Activité = clic, frappe ou défilement, signalés au serveur au plus une fois par minute | [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel) |
| D15 | Recherche séparée par onglet ; seul l'assistant mélange partagé et personnel | [Composants](#composants--comportements) |
| D16 | Téléphone : tout est possible, l'usage principal reste l'ordinateur | [Responsive](#responsive) |
| D17 | Mot de passe oublié : lien par e-mail seul, sans numéro de mobile (PRD v1.7, INV-30). Remplace la double vérification e-mail + SMS de la v1.6 | [Mot de passe oublié](#écran-10--mot-de-passe-oublié), [Inscription](#écran-2--inscription) |
| D18 | Code oublié : tant que l'archivage n'est pas construit (fin d'E01, si le temps le permet), un message explique que le code ne peut pas être récupéré ; rien n'est supprimé (PRD v1.7, INV-9) | [Espace personnel](#écran-6--bibliothèque--mon-espace-personnel), [Parcours 5](#parcours-5--léa-a-oublié-son-code) |
| D19 | PDF : texte extrait dans le navigateur avant l'envoi ; un PDF sans texte est signalé tout de suite (PRD v1.7, OQ-3) | [Ajout](#écran-8--ajouter-ou-modifier-un-document) |

## Vérification BMAD

Contrôle du 2026-12-21, refait après la révision du planning (PRD v1.7) : chaque fonctionnalité du PRD a un écran et au moins un parcours.

| Fonctionnalité | Écran(s) | Parcours |
|---|---|---|
| CAP-1 Compte sécurisé | [Connexion](#écran-1--connexion), [Inscription](#écran-2--inscription), [Mot de passe oublié](#écran-10--mot-de-passe-oublié), menu « Se déconnecter » | Parcours 0, 2, 8 |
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

| # | Hypothèse | Pourquoi | À confirmer |
|---|---|---|---|
| H1 | L'adresse e-mail **n'est pas vérifiée à l'inscription**, pour garder une inscription rapide (OKR-6). Conséquence : une erreur de frappe empêchera plus tard la réinitialisation du mot de passe, et il faudra passer par l'administrateur. | Premier succès en moins de 3 minutes | Avant E01 |
| H2 | Valeurs de sécurité du mot de passe oublié : lien de 30 min à usage unique, 3 demandes de lien par heure, déconnexion des autres sessions. | Usages courants | Document d'architecture |

## Questions ouvertes

| Question | Proposition | Qui tranche | Pour quand |
|---|---|---|---|
| **Espace archivé** : peut-on déplacer un document de l'espace archivé vers le nouvel espace ? | Non dans le MVP : consultation seule | Porteur de projet | Avant E02 |
| **Arrêter une réponse** en cours d'écriture : utile pour le MVP ? | Oui, bouton « Arrêter » (simple à faire) | Document d'architecture | Avant E04 |
| **Service d'envoi des e-mails** (PRD OQ-5) : l'offre gratuite de Supabase Auth suffit-elle ? | Oui pour le MVP (peu d'utilisateurs) ; sinon, un service d'e-mails externe | Document d'architecture | Avant E01 |
