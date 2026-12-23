# NexaMind AI — Contrôle de préparation

> **Date :** 23 décembre 2026, troisième contrôle, refait le même jour après les corrections. Il complète ceux du 22 décembre.
> **Fait par :** Claude, avec les outils de tickets BMAD. Le workflow « bmad-check-implementation-readiness » n'est pas installé.
> **But :** savoir si le projet est prêt à être construit. Rien n'est encore construit ni testé.

> **Mise à jour du 23 décembre, après ce contrôle :** les [règles de la formation](epics.md#règles-de-ma-formation) s'appliquent. Vous lancez vous-même le SQL dans le SQL Editor, sans outil Supabase en ligne de commande ; aucun script ne se connecte avec un compte d'essai ; la mise en ligne (2.14) passe après l'IA. Les 4 fiches du sprint 1 sont validées, et les dates du plan sont des repères : la qualité passe avant. Les passages concernés sont corrigés ; le reste décrit l'état au moment du contrôle.

## Décision : prêt sous conditions

**Plus aucun document ne bloque la story 1.1.** Vous avez validé les trois réponses le 23 décembre 2026. Les corrections N1 à N9 sont appliquées dans les documents, et les contrôles ont été refaits.

**Vos préparatifs pour lancer la 1.1 sont faits** : les mots de passe d'essai sont choisis, et vous avez remplacé le mot de passe de la base, qui avait été collé dans une conversation. Pendant la story, vous lancerez vous-même le SQL dans le SQL Editor.

**Pourquoi pas « prêt » ?** Les stories 1.5 et suivantes n'ont pas encore leur fiche, et quatre stories restent à couper en deux (R1 et R2, déjà acceptées).

## Points trouvés le 23 décembre

| # | Bloque | Problème constaté | Solution proposée | État |
|---|---|---|---|---|
| **P1** | 1.1 | Vos 5 accords n'étaient pas donnés. La base est vide, et la vérification de l'e-mail est encore active : ce réglage se fera au début de la 1.1. | Donner les accords du [suivi du sprint 1](suivi-sprint-1.md#avant-de-commencer-la-11). | Accords donnés |
| **N1** | Tests de la 1.1 | Supabase refuse les adresses d'exemple et de test, du type `@example.com`. De plus, aucun document ne dit comment supprimer les comptes créés par les tests, et la clé secrète n'arrive qu'à la 1.4. | Adresses fictives sur votre domaine, avec un préfixe reconnaissable (`essai-…@kerynovia.com`). Aucun e-mail n'est envoyé, une fois la vérification désactivée. Vous supprimez ces comptes dans Supabase en fin de sprint. | Corrigé : fiche 1.1, suivi |
| **R1** | 1.5 et suivantes | Seules les 4 stories du sprint 1 ont une fiche détaillée. | Écrire chaque fiche juste avant sa story (réserve déjà acceptée). | Accepté |
| **N2** | 1.2, puis 1.8 | La 1.8 exige qu'un second navigateur soit déconnecté après un changement de mot de passe. Or le contrôle de session déjà en place (`getClaims`) accepte une session fermée jusqu'à son expiration, soit 1 heure par défaut. Le critère échouerait. | Sur chaque page et action protégée, demander à Supabase si la session existe encore (`getUser`). Limite restante : une personne qui interroge Supabase directement garde ses droits jusqu'à l'expiration, mais pas l'accès à l'espace personnel, qui est refermé. | Corrigé : ARCHITECTURE.md, epics.md, tickets |
| **N3** | 1.3 | Le critère « le menu s'ouvre et se ferme à 1280 px » contredit l'UX et le ticket E01 : dès 1024 px, le menu est fixe. Le critère est impossible à réussir. | « À 1280 px, le menu est toujours visible. À 768, 390 et 320 px, il s'ouvre et se ferme, à la souris et au clavier. » À corriger dans epics.md et dans le ticket 3. | Corrigé : epics.md, ticket 3 |
| **N4** | 1.3 | Par défaut, la déconnexion de Supabase ferme la session sur **tous** les appareils. Le ticket E01 demande de fermer seulement la session en cours. | Le préciser dans la fiche 1.3, avec un test à deux navigateurs : se déconnecter dans l'un laisse l'autre connecté. | Corrigé : ARCHITECTURE.md, EXPERIENCE.md, epics.md, ticket 3 |

## Améliorations non bloquantes

Toutes ont été appliquées le 23 décembre, dans epics.md, et aussi dans EXPERIENCE.md (N8, N9) et plan-sprints.md (N5).

| # | Avant | Problème constaté | Solution proposée |
|---|---|---|---|
| **N5** | Le 3 janvier | En cas de retard, les 2.11 et 2.12 passent après l'IA. Mais la 4.3 (sprint 7) utilise la liste d'administration créée par la 2.11, et le jalon « sans IA » demande de reclasser un document et de gérer une catégorie. | Si la 2.11 est reportée, le critère « filtre Erreur » de la 4.3 est reporté avec elle. Le jalon indique « si les 2.11 et 2.12 sont faites », et ces points sont rejoués avant le 25 janvier. |
| **N6** | Fin du lot E01 | L'UX demande un contrôle automatique d'accessibilité (Lighthouse ou axe) à chaque lot. epics.md ne le reprend pas. | L'ajouter aux règles communes d'epics.md. |
| **N7** | Fiches 2.2 et 4.5a | Deux éléments de l'UX n'ont aucun critère : « Afficher plus » après 20 documents, et « Copier la réponse ». | Ajouter un critère dans chacune de ces deux fiches. |
| **N8** | Fiches 4.5a et 4.6 | L'UX affiche 1 à 5 sources, alors que l'IA peut recevoir 8 passages, donc jusqu'à 8 documents. INV-19 demande d'afficher tous les documents utilisés. | Afficher tous les documents réellement cités, jusqu'à 8. |
| **N9** | Fiches 4.6 et 4.10 | Deux critères sont trop vagues : « sans suggestion utile » et « n'invente rien ». | 4.6 : une suggestion est un document trouvé au-dessus du seuil de ressemblance, mais non cité. 4.10 : vous retrouvez chaque point du résumé dans le texte d'origine. |

**Limite connue, à assumer devant le jury :** l'inscription dit si une adresse e-mail a déjà un compte, alors que « Mot de passe oublié » le cache. C'est votre choix validé, plus simple pour l'utilisateur.

**Journal de bord :** plusieurs cases des étapes 1 à 6 sont encore « à compléter ». Le jury évalue cette démarche.

## Réserves acceptées

| # | Réserve | Règle à respecter | Quand elle disparaît |
|---|---|---|---|
| **R1** | Seules les 4 stories du sprint 1 ont une fiche détaillée. | Une story sans fiche ne commence pas. | Au fil des stories |
| **R2** | 2.1, 2.13, 2.14 et 4.1 sont trop grosses ; 2.8, 4.5a et 4.9 sont à surveiller. | Couper au début du lot, sans retirer de critère. | Au début des lots E02 et E03 ; au sprint 10 pour la 2.14 |

**À savoir aussi :**

- **Fonctions reportables :** si le temps manque, le résumé (4.10) puis « À lire aussi » (4.6) peuvent être reportés, jamais retirés. Non construits pour la soutenance, ils sont signalés « non livrés ».
- **Nombre de conversations :** espace verrouillé, un dossier ne révèle ni titre ni nombre. L'historique, lui, montre encore une ligne « 🔒 Conversation personnelle » par conversation. Seul son propriétaire la voit.
- **Question ouverte :** que faire si un nouveau code est identique à celui d'un espace archivé ? À trancher seulement si la story 1.9, en option, est construite.

## Ce que vous devez fournir

Sans ces éléments, les stories concernées ne peuvent pas avancer.

| Avant | Ce qu'il faut |
|---|---|
| **1.1** | Votre accord pour les 4 changements Supabase et pour installer Zod et Vitest (donnés) ; vous lancez vous-même le SQL. Détail dans le [suivi du sprint 1](suivi-sprint-1.md). |
| 1.4 | Votre accord pour le compte administrateur de développement, et la clé secrète Supabase |
| 1.5 à 1.7 | Votre accord pour chaque migration, et le secret du serveur (1.5) |
| 1.8 (29 décembre) | La clé Resend et votre accord pour l'envoi des e-mails |
| 2.13 (7 janvier) | Les mots de passe et codes de démonstration |
| **Epic 4, l'IA** (10 janvier) | La clé Gemini, 5 $ de crédit **sans recharge automatique**, et le nombre de demandes par minute lu dans Google AI Studio |
| 2.14 (séquence 12) | Le compte Vercel, la ligne DNS chez OVH et votre accord pour le second projet Supabase |

**Dépôt public :** aucun de ces mots de passe, codes ou clés ne doit être écrit dans Git, ni collé dans une conversation.

## Corrections appliquées

Toutes ont été validées par vous le 22 décembre 2026. Elles concernent les deux premiers contrôles ; les points N1 à N9 sont traités plus haut.

| # | Problème trouvé au premier contrôle | Ce qui a été fait | Document |
|---|---|---|---|
| B1 | Fiches 1.2 à 1.4 absentes | Réserve acceptée (R1) | epics.md, ticket E01 |
| B2 | Premiers pas (3.3) sans stockage | La 3.3 crée la table des préférences, avec l'étape « document ouvert » | epics.md, ARCHITECTURE.md |
| B3 | Contenu verrouillé impossible à reconnaître | La base répond « à vous, mais verrouillé » au seul propriétaire, sans titre ni nombre | ARCHITECTURE.md (AD-3), EXPERIENCE.md, 2.8 |
| B4 | Extraits restant chez les autres après une suppression | La base les efface elle-même, dans la même opération | ARCHITECTURE.md (AD-7), 4.6 |
| A1 | Connexion qui parle de l'IA trop tôt | Textes provisoires choisis | EXPERIENCE.md, 1.2 |
| A2 | Détails manquants pour les fiches 1.2 et 1.4 | Décisions notées, et critères ajoutés | Tickets E01, epics.md, ARCHITECTURE.md |
| A3 | Bibliothèque de composants non choisie | Aucune : Tailwind seul | ARCHITECTURE.md, DESIGN.md |
| A4 | Critères manquants pour l'administrateur | Suppression (2.11) et refus pour un collaborateur (2.12) | epics.md |
| A5 | Fichier personnel non testé | Téléchargement refusé (2.8) | epics.md |
| A6 | Document supprimé non testé dans la recherche | Critère ajouté (4.4) | epics.md |
| A7 | Rapidité sans critère | Moins de 5 secondes (4.13) | epics.md |
| A8 | Jeux de test oubliés | 10 recherches et 5 comptes rendus écrits dans la 2.13 ; limite relevée pendant les essais | PRD, epics.md, ARCHITECTURE.md |
| A9 | Mots de passe et codes de démonstration | Choisis par vous, hors de Git, y compris pour les comptes d'essai | epics.md (règle 6), ARCHITECTURE.md, fiche 1.1 |
| A10 | Stories trop grosses | Réserve acceptée (R2) ; découpages notés | epics.md, plan-sprints.md |
| A11 | « Retirer » au lieu de « reporter » | Règle de report écrite ; 2.11 et 2.12 à finir avant le 25 janvier | PRD, epics.md, plan-sprints.md |
| A12 | Question et titre visibles, espace verrouillé | Masqués aussi | EXPERIENCE.md, ARCHITECTURE.md (AD-10), 4.9 |
| A13 | Deux phrases inexactes | INV-22 et H1 corrigées | PRD, ticket E01, EXPERIENCE.md |
| A14 | Calendrier écrit deux fois | epics.md d'abord, puis plan-sprints.md | Ces deux documents |

## Résultat des trois contrôles

**1. Cohérence.** Les rôles, les droits, les données et l'ordre des lots concordent. Les règles recopiées dans le ticket E01 sont identiques à celles du PRD. Je ne connais plus d'écart ouvert entre les documents. Les maquettes montrent l'application finale : en cas d'écart, EXPERIENCE.md gagne.

**2. Couverture.** Les 12 fonctionnalités, 34 règles et 6 objectifs du PRD ont tous une story, comme les 49 exigences du lot E01. Je n'ai trouvé ni exigence oubliée, ni story sans besoin, ni story en double. La 3.5 (option) répond à la contrainte C2 de l'UX, et non à une exigence du PRD.

**3. Critères.** Les 42 stories ont chacune entre 3 et 6 critères, soit 174 au total. Les critères impossibles ou vagues ont été corrigés (N2, N3, N9).

**4. IA et RAG.** Les prérequis sont décrits : crédit Gemini, extension pgvector, limites et plafond. Les critères sont chiffrés : 10 questions de test, 5 hors sujet, 10 pièges et 10 recherches. Ces jeux de test restent à écrire, dans la story 2.13.

## Exigences, stories et vérification

**États :** « Couvert » : une story existe, avec des critères suffisants. Sa fiche détaillée est écrite au plus tard juste avant de la construire ; celles des stories 1.1 à 1.4 existent. « En option » : le PRD autorise à ne pas le construire. Aucune exigence n'est encore construite.

**Documents :** le PRD définit chaque exigence. La dernière colonne indique où se trouvent les critères : « Tickets E01 » ou « epics.md ».

### Fonctionnalités

| Exigence | Story | Critères de vérification | État | Document |
|---|---|---|---|---|
| CAP-1 Compte sécurisé | 1.1, 1.2, 1.3, 1.8 | Inscription, connexion et déconnexion ; mauvais mot de passe refusé ; lien e-mail à usage unique | Couvert | Tickets E01 |
| CAP-2 Espace personnel | 1.5, 1.6, 1.7, 2.8 ; option 1.9 | Ouverture par code ; blocage après 5 erreurs ; fermeture à 15 minutes | Couvert | Tickets E01, epics.md |
| CAP-3 Ajout de contenus | 2.1, 2.4, 2.5, 2.8 | Texte, TXT, Markdown et PDF ajoutés ; mauvais format, plus de 20 Mo ou PDF scanné refusés | Couvert | epics.md |
| CAP-4 Organisation et gestion | 2.2, 2.3, 2.6, 2.7, 2.9, 2.12 | Filtre exact ; modification et suppression de ses documents ; catégories refusées à un collaborateur | Couvert | epics.md |
| CAP-5 Résumé automatique | 4.10 | 3 points sans invention ; étape absente sous 300 mots ; ajout possible sans IA | Couvert | epics.md |
| CAP-6 Préparation pour l'IA | 4.1, 4.3, 4.4 | « Prêt » en moins d'une minute ; « Erreur » et « Réessayer » si l'IA est coupée | Couvert | epics.md |
| CAP-7 Recherche | 2.10, 3.4, 4.4 | Mots exacts ; bon document dans les 3 premiers, 8 fois sur 10 ; 0 fuite | Couvert | epics.md |
| CAP-8 Assistant avec sources | 4.5a, 4.5b, 4.6, 4.7, 4.9, 4.13 | Réponse sourcée ; aveu d'ignorance ; message en cas de panne | Couvert | epics.md |
| CAP-9 Historique | 4.8, 4.11 | Conversation retrouvée et poursuivie ; refusée à un autre compte | Couvert | epics.md |
| CAP-10 Tableau de bord | 3.1, 3.3, 4.11 | 5 derniers documents ; chiffres ; accès à l'assistant | Couvert | epics.md |
| CAP-11 Démonstration | 2.13 | 15 à 20 documents, 4 catégories, 3 comptes ; aucun doublon ni secret dans Git | Couvert | epics.md |
| CAP-12 Administration | 1.4, 2.11, 2.12 | Liste des comptes ; gestion des documents et des catégories ; collaborateur refusé | Couvert | Tickets E01, epics.md |

### Règles métier

| Exigence | Story | Critères de vérification | État | Document |
|---|---|---|---|---|
| INV-1 Accès réservé aux connectés | 1.2, 1.3, 2.14 | En fenêtre privée, l'accueil mène à la connexion | Couvert | Tickets E01 |
| INV-2 Partagés lisibles par tous | 2.1, 2.2 | Un second compte voit le document | Couvert | epics.md |
| INV-3 Personnels cloisonnés | 2.8, 2.10, 2.13, 4.4, 4.9 | Un second compte ne trouve rien, voit la page introuvable et ne peut pas télécharger le fichier | Couvert | epics.md |
| INV-4 Personnel jamais partagé | 2.9 | Aucun écran ne permet le partage ; la base refuse | Couvert | epics.md |
| INV-5 Espace verrouillé masqué | 1.6, 1.7, 2.8, 3.1, 4.9 | Aucun titre ni nombre de dossiers visible ; question et titre des conversations personnelles masqués | Couvert | Tickets E01, epics.md |
| INV-6 Ouverture par code | 1.6 | Le bon code ouvre, dans ce navigateur seulement | Couvert | Tickets E01 |
| INV-7 Fermeture après 15 minutes | 1.7 | Avertissement à 14 minutes, fermeture à 15 | Couvert | Tickets E01 |
| INV-8 Blocage après 5 erreurs | 1.6 | Deux navigateurs bloqués 15 minutes, même après rechargement | Couvert | Tickets E01 |
| INV-9 Code oublié | 1.6 (message) ; option 1.9 | Message clair, rien n'est supprimé ; archivage si la 1.9 est faite | En option (archivage) | Tickets E01 |
| INV-10 Modification réservée | 2.6, 2.11 | Bouton absent et adresse refusée pour un collègue | Couvert | epics.md |
| INV-11 Suppression réservée | 2.7, 2.11 | Bouton absent pour un collègue ; l'administrateur supprime | Couvert | epics.md |
| INV-12 Personnels cachés à l'administrateur | 1.4, 1.5, 2.8, 2.11, 2.12, 4.9 | Aucun titre, nombre ou contenu visible en administrateur | Couvert | Tickets E01, epics.md |
| INV-13 Toujours collaborateur | 1.1, 1.4 | Réclamer le rôle administrateur donne un collaborateur | Couvert | Tickets E01 |
| INV-14 Conversations privées | 4.5a, 4.8, 4.11 | Un autre compte ou l'administrateur voit la page introuvable | Couvert | epics.md |
| INV-15 Filtrage avant l'IA | 4.4, 4.5a, 4.9, 4.13 | 10 questions pièges, 0 fuite | Couvert | epics.md |
| INV-16 L'assistant lit mes dossiers, espace ouvert | 4.9 | Espace ouvert : source personnelle ; verrouillé : rien | Couvert | epics.md |
| INV-17 Réponses fondées sur les documents | 4.5a, 4.13 | 8 réponses justes et sourcées sur 10 | Couvert | epics.md |
| INV-18 Aveu d'ignorance | 4.5a, 4.5b, 4.13 | 5 aveux sur 5 questions hors sujet | Couvert | epics.md |
| INV-19 Sources citées | 4.5a, 4.5b, 4.6 | Les sources sont de vrais documents ; un clic montre le passage | Couvert | epics.md |
| INV-20 Sources « 🔒 Personnel » | 4.9 | La source personnelle porte la marque | Couvert | epics.md |
| INV-21 Règles dans la base | 1.1, 1.4, 1.5, 2.1, 2.4, 2.6 à 2.8, 2.11 | Script SQL lancé par vous, sans passer par l'écran, qui annule tout | Couvert | Tickets E01, epics.md |
| INV-22 Clés côté serveur | 1.4, 1.5, 1.8, 4.1, 4.10 | Aucune clé secrète dans le navigateur ni dans Git | Couvert | Tickets E01, ARCHITECTURE.md |
| INV-23 Mots de passe et codes illisibles | 1.1, 1.5, 1.8 | Relecture des tables et des journaux | Couvert | Tickets E01 |
| INV-24 Code non modifiable | 1.5, 1.6, 1.8 | Aucun écran ni aucune fonction ne le change | Couvert | Tickets E01 |
| INV-25 Ouverture vérifiée par le serveur | 1.6, 1.7, 2.8, 4.1, 4.3, 4.9, 4.10 | Un espace expiré ne se rouvre pas sans code | Couvert | Tickets E01, epics.md |
| INV-26 Passages retirés | 4.1, 4.4 | Après modification, nouvelle préparation ; un document supprimé n'est plus trouvé | Couvert | epics.md |
| INV-27 Panne de l'IA | 4.7 | Message en 30 secondes au plus, puis « Réessayer » | Couvert | epics.md |
| INV-28 Ancien espace retrouvé | Option 1.9 | L'ancien code ouvre l'archive en lecture seule | En option | Tickets E01 |
| INV-29 Fin de l'archive | Option 1.9 | Après 30 jours, le code est refusé | En option | Tickets E01 |
| INV-30 Mot de passe par e-mail | 1.8 | Lien utilisable une fois ; second navigateur déconnecté | Couvert | Tickets E01 |
| INV-31 « Dossiers clients » réservée | 2.1, 2.8, 2.12 | Absente pour un partagé, imposée pour un personnel | Couvert | epics.md |
| INV-32 Suppression complète | 2.7, 2.9, 4.6 | Fichier indisponible ; source « Document supprimé », même chez une autre personne | Couvert | epics.md |
| INV-33 Recherche de secours | 2.10, 4.4, 4.7 | IA coupée : résultats par mots exacts et message | Couvert | epics.md |
| INV-34 Limites d'IA | 4.2, 4.4, 4.5a, 4.7, 4.10 | Chaque limite testée ; plafond commun testé avec un second compte | Couvert | epics.md |

### Objectifs mesurés

| Exigence | Story | Critères de vérification | État | Document |
|---|---|---|---|---|
| OKR-1 Bonnes réponses | 2.13, 4.4, 4.5a, 4.13 | 8 sur 10, avec au plus 1 « je ne trouve pas » | Couvert | epics.md |
| OKR-2 Honnêteté | 4.5a, 4.13 | 5 aveux sur 5 | Couvert | epics.md |
| OKR-3 Réactivité | 4.5b, 4.13 | Début de réponse en moins de 5 secondes (médiane) | Couvert | epics.md |
| OKR-4 Zéro fuite | 1.5, 1.6, 2.8, 2.10, 2.13, 4.4, 4.9, 4.13 | 0 fuite sur 10 questions pièges | Couvert | Tickets E01, epics.md |
| OKR-5 Contenu vite disponible | 4.1, fin de l'epic 4 | Document cité en moins d'une minute, sur 3 ajouts | Couvert | epics.md |
| OKR-6 Premier succès rapide | 1.1, 3.3, 4.11, fin de l'epic 4 | Compte en moins d'une minute, première réponse en moins de 3 | Couvert | Tickets E01, epics.md |

## Critères de chaque story

« Fiche » : le cas est couvert par les règles communes, et sera détaillé dans la fiche. « — » : sans objet. La fiche reste à écrire à partir de la 1.5.

Les règles communes d'epics.md s'ajoutent à chaque story : états d'erreur de l'écran, et vérification des accès interdits par un script SQL.

| Story | Réussite | Erreur | Refus d'accès | Remarque |
|---|---|---|---|---|
| **1.1** Créer son compte | Oui | Oui | Oui | **Prête** ; fiche validée, accords donnés |
| 1.2 Se connecter | Oui | Oui | Oui | Contrôle de session décidé (N2) |
| 1.3 Menu et déconnexion | Oui | Oui | Oui | N3 et N4 corrigés |
| 1.4 Liste des utilisateurs | Oui | Oui | Oui | Votre accord et la clé secrète |
| 1.5 Créer son espace | Oui | Oui | Oui | |
| 1.6 Ouvrir et verrouiller | Oui | Oui | Oui | |
| 1.7 Fermeture automatique | Oui | — | Oui | |
| 1.8 Mot de passe oublié | Oui | Oui | Oui | Clé Resend |
| 1.9 Code oublié (option) | Oui | Oui | Oui | Question ouverte |
| 2.1 Texte partagé | Oui | Oui | Oui | À couper en deux |
| 2.2 Classer et filtrer | Oui | Oui | — | |
| 2.3 Lire dans un volet | Oui | Oui | — | |
| 2.4 Importer TXT ou Markdown | Oui | Oui | — | |
| 2.5 Importer un PDF | Oui | Oui | — | |
| 2.6 Modifier | Oui | Fiche | Oui | |
| 2.7 Supprimer | Oui | Fiche | Oui | |
| 2.8 Dossier client | Oui | Oui | Oui | Taille à surveiller |
| 2.9 Gérer ses dossiers | Oui | Oui | Oui | |
| 2.10 Mots exacts | Oui | Oui | Oui | |
| 2.11 Documents, administrateur | Oui | Fiche | Oui | |
| 2.12 Catégories | Oui | Oui | Oui | À finir avant la soutenance |
| 2.13 Démonstration | Oui | Oui | Oui | À couper en deux |
| 2.14 Mise en ligne | Oui | Fiche | Oui | À couper en deux ; prérequis |
| 3.1 Accueil | Oui | Fiche | Oui | |
| 3.2 Nouveautés (option) | Oui | — | Oui | |
| 3.3 Premiers pas | Oui | — | — | Crée la table des préférences |
| 3.4 Ctrl + K | Oui | Fiche | Oui | |
| 3.5 Hors connexion (option) | Oui | Oui | — | |
| 4.1 Préparer | Oui | Oui | — | À couper en deux ; prérequis de l'IA |
| 4.2 Limiter le coût | Oui | Oui | — | |
| 4.3 Documents déjà présents | Oui | Oui | Oui | Dépend de la 2.11 (N5) |
| 4.4 Chercher par le sens | Oui | Oui | Oui | |
| 4.5a Réponse avec sources | Oui | Oui | Fiche | Taille à surveiller |
| 4.5b Réponse qui s'écrit | Oui | Oui | — | |
| 4.6 Vérifier une source | Oui | Oui | — | |
| 4.7 Arrêt et panne | Oui | Oui | — | |
| 4.8 Historique | Oui | Oui | Oui | |
| 4.9 Dossiers personnels | Oui | — | Oui | Taille à surveiller |
| 4.10 Résumé | Oui | Oui | — | Peut être reportée |
| 4.11 Question depuis l'accueil | Oui | Fiche | Oui | |
| 4.12 Assistant partout (option) | Oui | Oui | Oui | |
| 4.13 Preuve de qualité | Oui | — | Oui | |

## Ordre de réalisation et première story

1. **Comptes et espaces :** 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8 (option : 1.9).
2. **Bibliothèque :** 2.1 à 2.13, dans l'ordre.
3. **Accueil :** 3.1, 3.3, 3.4 (options : 3.2, 3.5), puis le jalon « sans IA ».
4. **IA :** 4.1 à 4.4, 4.5a, 4.5b, 4.6 à 4.11, la mise en ligne (2.14), puis 4.13 (option : 4.12).

**La première story est la 1.1, « Créer son compte ».** Elle ne dépend d'aucune autre, et sa fiche contient 5 exigences. Sa fiche est validée ; elle peut commencer quand vous le demanderez.

Le [suivi du sprint 1](suivi-sprint-1.md) existe déjà. Le workflow « bmad-sprint-planning » n'est pas installé ; ce suivi le remplace.

## Vos réponses du 23 décembre

1. **Démarrage de la 1.1 :** les 5 accords sont donnés, avec des adresses d'essai en `essai-…@kerynovia.com`.
2. **Sessions :** chaque session est vérifiée auprès de Supabase, et la déconnexion ne ferme que l'appareil utilisé.
3. **Corrections des documents :** N3 et N5 à N9 sont appliquées comme proposé.

## Vos réponses du 22 décembre

Le 22 décembre 2026, vous avez accepté les trois réponses proposées :

1. **Textes de la connexion avant l'IA :** « La mémoire de NexaWorks, au même endroit. » et « Des documents classés et partagés ».
2. **Si le temps manque :** le résumé et « À lire aussi » sont reportés par une décision datée, jamais retirés.
3. **Espace verrouillé :** la question et le titre d'une conversation personnelle sont masqués aussi.

## Fichiers utilisés et limites

- [AGENTS.md](../AGENTS.md)
- [PRD v1.13](../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md)
- Tickets : [initiative](../_bmad-output/initiative-nexamind-ai/initiative-nexamind-ai.md), [liste des lots](../_bmad-output/initiative-nexamind-ai/tickets/tickets.toml), [lot E01](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/epic-comptes-et-espaces.md), [ses stories](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/tickets.toml) et [fiche 1.1](../_bmad-output/initiative-nexamind-ai/tickets/epic-comptes-et-espaces/tickets/story-un-nouveau-collaborateur-cree-son-compte.md)
- [EXPERIENCE.md](EXPERIENCE.md), [DESIGN.md](DESIGN.md), [ARCHITECTURE.md](ARCHITECTURE.md), [epics.md](epics.md), [plan-sprints.md](plan-sprints.md) et [enonce-challenge.md](enonce-challenge.md)
- [Note de cadrage](note-de-cadrage.md.odt), relue cette fois. Elle donnait les mêmes droits à tous ; le PRD remplace ce choix par deux rôles.
- En complément : [journal de bord](journal-vibe-coding.md), [maquettes de connexion et d'inscription](maquettes/ecrans-secondaires.html), et le code de départ

**Documents absents ou non validés :** aucun document principal ne manque ; le PRD, l'UX, l'architecture et epics.md sont validés. Il manque 38 fiches de story sur 42, ce qui est prévu (R1). La seule question ouverte porte sur la 1.9, en option.

**Contrôles automatiques du 23 décembre :** l'outil de tickets BMAD ne trouve aucune exigence sans story ni erreur d'ordre dans le lot E01. Les 277 liens internes sont valides. Les versions prévues de Gemini, pdf.js, Zod, Vitest et de l'outil Supabase existent bien.

**Secrets :** une recherche dans les fichiers suivis et l'historique Git n'a trouvé aucune clé connue (Supabase, Google). Elle ne prouve pas l'absence de tout mot de passe. La maquette de l'espace personnel contient un code d'exemple public : ne l'utilisez jamais comme vrai code.

**Supabase, en lecture seule :** le projet de développement est actif, à Francfort. Il ne contient aucune table de l'application, aucun compte et aucune migration. Le projet est déjà relié : l'adresse et la clé publique de `.env.local` sont les bonnes, et le service répond.

**Limites :** c'est une relecture des documents, faite sans second relecteur. Vercel, Resend et Gemini n'ont pas été consultés. Les constats sur les sessions viennent de la documentation Supabase et du code installé, pas d'un essai.
