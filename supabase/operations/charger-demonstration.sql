-- Charger la bibliothèque de démonstration (story 2.13).
-- À lancer en entier dans le SQL Editor de Supabase, après la migration 0011.
--
-- AVANT, dans l'application :
--   1. le compte administrateur existe ;
--   2. les comptes « Léa Moreau » et « Karim Benali » existent ;
--   3. Léa et Karim ont chacun créé leur espace personnel, avec leur code.
-- S'il manque quelque chose, le script n'écrit rien et dit quoi faire.
--
-- Ce qu'il fait :
--   - il ajoute 18 documents partagés et 2 dossiers clients personnels, tous inventés ;
--   - il crée une catégorie si son nom n'existe pas encore (« Projets »). Il n'en
--     renomme et n'en supprime aucune.
--
-- On peut le relancer : chaque document a un identifiant fixe, donc aucun doublon. Les
-- 20 documents reviennent à leur état de départ : ce que vous y avez changé est perdu.
-- Vos autres documents ne sont pas touchés.
--
-- Il ne contient ni mot de passe, ni code, ni adresse e-mail, et n'ouvre aucun espace.
-- Les textes viennent de docs/demonstration/documents.md : un test vérifie qu'ils sont
-- identiques.

begin;

create temporary table demonstration (
  numero int primary key,
  titre text not null,
  categorie text not null,
  auteur text not null,
  ajoute_le timestamptz not null,
  mots_cles text[] not null,
  texte text not null,
  id uuid generated always as (
    ('dec0de00-0000-4000-8000-' || lpad(numero::text, 12, '0'))::uuid
  ) stored,
  auteur_id uuid,
  deja_la boolean
) on commit drop;
-- Table temporaire, effacée à la fin. Sans cette ligne, le SQL Editor affiche un avertissement.
alter table demonstration enable row level security;

insert into demonstration (numero, titre, categorie, auteur, ajoute_le, mots_cles, texte)
values
  (1, 'Accueillir un nouveau client',
   'Procédures', 'Léa Moreau', '2026-11-03 10:00 Europe/Paris',
   '{"client","rendez-vous","proposition"}',
   $texte$Objet : que chaque nouveau client reçoive le même accueil, quel que soit le collègue qui lui répond.

1. Premier contact
Répondre à toute demande en 1 jour ouvré au maximum. Noter le nom de l'entreprise, son activité, son besoin et la personne à rappeler.

2. Rendez-vous de cadrage
Le proposer dans les 5 jours ouvrés. Il dure 45 minutes, en visio ou sur place. On pose toujours trois questions : qu'est-ce qui vous prend le plus de temps, qu'avez-vous déjà essayé, et à quoi verrez-vous que c'est réussi ?

3. Compte rendu
L'envoyer au client sous 24 heures, puis l'ajouter dans la bibliothèque, catégorie Comptes rendus. Les informations confidentielles vont dans l'espace personnel du consultant, jamais dans un document partagé.

4. Proposition commerciale
L'envoyer dans les 3 jours ouvrés après le rendez-vous. Elle est valable 30 jours. Elle reprend un forfait de la grille tarifaire et nomme un seul consultant référent.

5. Démarrage
Après la signature, Sophie Martin crée la fiche du client et prépare la facture d'acompte s'il y en a une. Le consultant référent appelle le client à la fin de la première semaine, puis à la fin du premier mois.

Si le client ne répond pas à la proposition : un rappel après 7 jours, un second après 15 jours, puis on classe la demande.$texte$),

  (2, 'Traiter une réclamation client',
   'Procédures', 'Léa Moreau', '2026-11-05 10:00 Europe/Paris',
   '{"réclamation","geste commercial","délai"}',
   $texte$Objet : répondre vite et de la même façon à un client mécontent.

Étape 1 - Accuser réception
Dans les 4 heures ouvrées, même sans solution. Dire qui s'occupe du dossier et quand le client aura une réponse.

Étape 2 - Comprendre
Rappeler le client le jour même si possible. Noter les faits, les dates et ce qu'il attend. Ne pas promettre de remboursement pendant cet appel.

Étape 3 - Répondre
Donner une réponse écrite sous 2 jours ouvrés. Elle explique ce qui s'est passé, ce qu'on corrige et à quelle date.

Étape 4 - Le geste commercial
Le consultant référent peut accorder seul une remise de 10 % au maximum sur la facture concernée. Au-delà de 10 %, ou si la facture dépasse 500 euros hors taxes, il faut l'accord écrit d'Inès Valdoré, la directrice.

Étape 5 - Éviter que cela recommence
Noter la réclamation dans le tableau de suivi, avec sa cause. Les réclamations du mois sont relues à la première réunion d'équipe du mois suivant.

Si le client menace d'arrêter son contrat, prévenir Inès Valdoré le jour même, avant toute réponse.$texte$),

  (3, 'Sécurité informatique : mots de passe, fichiers et ordinateur perdu',
   'Procédures', 'Administrateur', '2026-11-09 10:00 Europe/Paris',
   '{"sécurité","ordinateur","vol","sauvegarde"}',
   $texte$Les règles de tous les jours
- Un mot de passe différent pour chaque outil, gardé dans le gestionnaire de mots de passe de l'équipe.
- L'ordinateur se verrouille dès qu'on quitte son bureau.
- Les fichiers de travail restent sur l'espace commun, sauvegardé chaque nuit. Une sauvegarde est gardée 30 jours.
- Aucun fichier client sur une clé USB ni dans une messagerie privée.

Ordinateur ou téléphone professionnel perdu ou volé
1. Prévenir Sophie Martin dans l'heure, même le soir ou le week-end.
2. Changer aussitôt le mot de passe de sa messagerie depuis un autre appareil.
3. Sophie Martin bloque l'appareil à distance et ferme ses connexions.
4. En cas de vol, déposer plainte sous 48 heures et lui remettre le récépissé.
5. Un appareil de remplacement est prêté sous 1 jour ouvré.

Message suspect
Ne pas cliquer et ne pas répondre. Le signaler dans le canal « Aide informatique ». Si on a déjà cliqué, le dire tout de suite : aucune sanction n'est prévue pour un signalement rapide.

Panne ou outil bloqué
Écrire dans le canal « Aide informatique ». Une réponse est donnée en 2 heures ouvrées au maximum.$texte$),

  (4, 'FAQ des nouveaux arrivants',
   'Procédures', 'Karim Benali', '2026-12-01 10:00 Europe/Paris',
   '{"FAQ","nouvel arrivant","équipe"}',
   $texte$Les questions que je me suis posées pendant mon premier mois. N'hésitez pas à me proposer les vôtres.

Que fait NexaWorks ?
Nous aidons des indépendants, des petites entreprises et des équipes projet à gérer leur activité quotidienne : organisation, suivi administratif, facturation et coordination de projet.

Qui fait quoi ?
Inès Valdoré est la directrice. Sophie Martin est responsable administrative : congés, paie, factures et matériel. Léa Moreau est consultante et pilote le projet Atlas. Karim Benali est consultant junior.

Quand a lieu la réunion d'équipe ?
Chaque lundi de 9 h 30 à 10 h 15. L'ordre du jour est ouvert jusqu'au vendredi midi.

Où ranger un compte rendu ?
Dans la bibliothèque, catégorie Comptes rendus, sous 24 heures. S'il contient des informations confidentielles sur un client, dans son espace personnel.

Comment nommer un fichier ?
Date, client, sujet. Par exemple : 2026-12-01 Pommeraude lancement.

Qui valide une proposition commerciale ?
Le consultant référent jusqu'à 3 000 euros hors taxes. Au-dessus, Inès Valdoré la relit avant l'envoi.

Que faire si je ne trouve pas une information ?
Chercher dans la bibliothèque, puis demander dans le canal « Entraide ». Quand on a la réponse, on l'ajoute à cette FAQ.$texte$),

  (5, 'Procédure de facturation des clients indépendants',
   'Facturation', 'Administrateur', '2026-11-04 10:00 Europe/Paris',
   '{"facture","indépendant","TVA","acompte"}',
   $texte$Objet : facturer un client indépendant ou auto-entrepreneur, sans oubli et dans les délais.

1. Avant la mission
Demander le nom complet, l'adresse de facturation et le numéro SIRET du client. Faire signer la proposition. Si la mission dépasse 1 000 euros hors taxes, facturer un acompte de 30 % à la signature.

2. Quand facturer
- Mission ponctuelle : dans les 5 jours ouvrés après la fin de la mission.
- Forfait mensuel : le premier jour ouvré du mois, pour le mois qui commence.

3. Ce que la facture contient
Le numéro de facture, la date, le SIRET du client, le détail de la mission, le montant hors taxes, la TVA et la date limite de paiement.

4. La TVA
NexaWorks facture la TVA à 20 %, même si le client indépendant n'est pas soumis à la TVA. La mention « TVA non applicable » ne figure donc jamais sur nos factures.

5. Le paiement
Par virement, dans les 30 jours après la date de la facture. L'acompte est déduit de la facture finale.

6. L'envoi
Le consultant référent vérifie le détail. Sophie Martin crée la facture et l'envoie par e-mail. Une copie est rangée dans l'espace commun.

Si la facture n'est pas payée à la date limite, suivre la procédure « Relancer une facture impayée ».$texte$),

  (6, 'Relancer une facture impayée',
   'Facturation', 'Administrateur', '2026-11-06 10:00 Europe/Paris',
   '{"relance","impayé","retard"}',
   $texte$La date limite de paiement est 30 jours après la date de la facture. Les délais ci-dessous partent de cette date limite.

Étape 1 - 5 jours de retard : un e-mail
Un message court et aimable, avec la facture en pièce jointe. Envoyé par Sophie Martin.

Étape 2 - 15 jours de retard : un appel
Le consultant référent appelle le client. Il cherche la raison et propose une date de paiement. Il note l'échange le jour même.

Étape 3 - 30 jours de retard : un courrier recommandé
Sophie Martin envoie une mise en demeure. Elle ajoute les pénalités de retard et l'indemnité forfaitaire de 40 euros pour frais de recouvrement. Les nouvelles missions sont suspendues.

Étape 4 - 45 jours de retard : la direction décide
Inès Valdoré choisit entre un dernier accord et une société de recouvrement.

Payer en plusieurs fois
Sophie Martin peut accepter un paiement en 3 fois au maximum, sur 3 mois. L'accord est toujours écrit. Au-delà, il faut l'accord d'Inès Valdoré.

À ne pas faire
Relancer un client qui a une réclamation en cours : on règle d'abord la réclamation. Ne jamais parler d'un impayé dans un document partagé.$texte$),

  (7, 'Grille tarifaire 2027',
   'Facturation', 'Administrateur', '2026-12-14 10:00 Europe/Paris',
   '{"tarif","forfait","remise"}',
   $texte$Tarifs hors taxes, valables du 1er janvier au 31 décembre 2027.

Forfaits mensuels
- Essentiel : 290 euros par mois, 4 heures d'accompagnement. Pour un indépendant.
- Équilibre : 540 euros par mois, 8 heures d'accompagnement. Pour une petite entreprise.
- Équipe : 1 150 euros par mois, 20 heures d'accompagnement. Pour une équipe projet.

Hors forfait
- Heure supplémentaire : 78 euros.
- Journée sur place : 590 euros, déplacement compris jusqu'à 50 kilomètres.
- Atelier d'une demi-journée, jusqu'à 8 personnes : 420 euros.

Durée et arrêt
L'engagement minimum est de 3 mois. Ensuite, le client peut arrêter avec un préavis de 1 mois. Les heures non utilisées sont reportées une seule fois, sur le mois suivant.

Remises
- 10 % pour un engagement de 12 mois. Le forfait Équilibre passe alors à 486 euros par mois.
- 5 % pour un client recommandé par un autre client, pendant 3 mois.
Les remises ne s'additionnent pas. Toute autre remise demande l'accord d'Inès Valdoré.

Clients actuels
Les nouveaux tarifs s'appliquent à la date anniversaire du contrat, après un courrier envoyé 2 mois avant.$texte$),

  (8, 'Congés et absences',
   'Ressources humaines', 'Administrateur', '2026-11-10 10:00 Europe/Paris',
   '{"congé","absence","maladie"}',
   $texte$Combien de jours
25 jours ouvrés de congés payés par an, soit un peu plus de 2 jours par mois travaillé. Les jours se prennent du 1er juin au 31 mai. Au plus 5 jours non pris sont reportés, jusqu'au 31 août.

Demander un congé
1. Vérifier le calendrier de l'équipe : deux personnes au moins doivent rester présentes.
2. Envoyer la demande à Sophie Martin au moins 3 semaines avant le départ. Pour plus de 10 jours d'affilée, 2 mois avant.
3. Elle répond sous 5 jours ouvrés. Attendre sa réponse avant de réserver un voyage.
4. Avant de partir, transmettre ses dossiers en cours à un collègue et le noter dans le calendrier.

Arrêt maladie
Prévenir Sophie Martin le jour même, avant 9 h 30. Envoyer l'arrêt de travail sous 48 heures. Un collègue reprend les rendez-vous de la journée.

Enfant malade
3 jours par an, payés, avec un certificat.

Événements familiaux
Mariage ou PACS : 4 jours. Naissance ou adoption : 3 jours. Déménagement : 1 jour, une fois par an.

Fermeture de fin d'année
Les bureaux sont fermés du 24 décembre au 1er janvier inclus. Ces jours sont décomptés des congés.$texte$),

  (9, 'Règles du télétravail',
   'Ressources humaines', 'Administrateur', '2026-11-12 10:00 Europe/Paris',
   '{"télétravail","bureau","horaires"}',
   $texte$Qui peut télétravailler
Toute l'équipe, après 3 mois dans l'entreprise. Avant, un jour par semaine est possible avec l'accord de Sophie Martin.

Combien de jours
2 jours par semaine au maximum. Le lundi et le jeudi se passent au bureau : le lundi pour la réunion d'équipe, le jeudi pour les ateliers communs.

Comment s'organiser
- Noter ses jours dans le calendrier de l'équipe avant le vendredi midi pour la semaine suivante.
- Être joignable de 9 h 30 à 12 h et de 14 h à 17 h.
- Un rendez-vous client sur place passe avant un jour de télétravail.
- Les jours non pris ne se reportent pas.

Le matériel
NexaWorks prête un ordinateur, un casque et, sur demande, un écran. Une indemnité de 2,50 euros est versée par jour de télétravail, avec la paie du mois.

Confidentialité
Pas d'appel client dans un lieu public. L'écran ne doit pas être visible par d'autres personnes.

Cas particuliers
Grossesse, problème de santé ou grève des transports : jusqu'à 5 jours par semaine, avec l'accord de Sophie Martin.$texte$),

  (10, 'Notes de frais',
   'Ressources humaines', 'Administrateur', '2026-11-16 10:00 Europe/Paris',
   '{"frais","remboursement","déplacement"}',
   $texte$Ce qui est remboursé, sur justificatif
- Déjeuner pendant un déplacement : 19 euros au maximum.
- Dîner avec une nuit sur place : 26 euros au maximum.
- Hôtel, petit déjeuner compris : 110 euros par nuit au maximum.
- Train : billet de seconde classe.
- Voiture personnelle : 0,45 euro par kilomètre, si le train n'est pas possible.
- Repas avec un client : 35 euros par personne, avec le nom des invités.

Ce qui ne l'est pas
Les amendes, le minibar, les pourboires et les repas pris au bureau.

Comment faire
1. Photographier le justificatif le jour même.
2. Remplir la note de frais du mois et la remettre à Sophie Martin avant le 25.
3. Le remboursement arrive avec la paie du même mois. Après le 25, il passe au mois suivant.

Accord avant la dépense
Toute dépense de plus de 150 euros demande l'accord écrit de Sophie Martin avant l'achat. Au-delà de 600 euros, celui d'Inès Valdoré.

Justificatif perdu
Une déclaration signée est acceptée 2 fois par an, pour 20 euros au maximum chaque fois.$texte$),

  (11, 'Parcours d''intégration d''un nouveau collègue',
   'Ressources humaines', 'Administrateur', '2026-11-18 10:00 Europe/Paris',
   '{"intégration","arrivée","parrain"}',
   $texte$But : qu'une personne soit à l'aise au bout d'un mois, et autonome au bout de trois.

Une semaine avant
Sophie Martin prépare l'ordinateur, les accès et le contrat. Elle choisit un parrain ou une marraine dans l'équipe.

Le premier jour
- 9 h 30 : accueil et tour des bureaux.
- 10 h 30 : remise du matériel et création des comptes.
- 12 h : déjeuner avec l'équipe, offert par NexaWorks.
- 14 h : lecture de la FAQ des nouveaux arrivants et de la procédure « Accueillir un nouveau client ».

La première semaine
Un point de 15 minutes chaque soir avec le parrain ou la marraine. Observer au moins 3 rendez-vous clients, sans les mener.

Du 8e au 30e jour
Mener un rendez-vous de cadrage accompagné. Écrire 2 comptes rendus, relus par le parrain ou la marraine. Le 30e jour, bilan de 45 minutes avec Sophie Martin.

Jusqu'au 90e jour
Suivre 2 clients en forfait Essentiel. Le 90e jour, bilan avec Inès Valdoré : ce qui va bien, ce qui manque et les objectifs des 6 mois suivants.

Rôle du parrain ou de la marraine
Environ 2 heures par semaine le premier mois, comptées comme du temps de travail.$texte$),

  (12, 'Fiche projet Atlas : l''espace client en ligne',
   'Projets', 'Léa Moreau', '2026-11-20 10:00 Europe/Paris',
   '{"Atlas","espace client","projet"}',
   $texte$En une phrase
Atlas donne à chaque client un espace en ligne pour suivre ses heures, ses factures et ses documents.

Pourquoi
Une demande de client sur trois porte sur une facture ou sur les heures restantes. Atlas doit réduire ces demandes de moitié en 6 mois.

L'équipe
Pilote : Léa Moreau. Suivi des factures : Sophie Martin. Essais avec les clients : Karim Benali. Décisions : Inès Valdoré.

Budget
18 000 euros hors taxes : 12 000 pour la réalisation, 4 000 pour les essais et 2 000 de réserve.

Calendrier
- Maquettes validées : 15 janvier 2027.
- Essai avec 3 clients volontaires : du 8 au 26 février 2027.
- Ouverture à tous les clients : 15 mars 2027.

Ce que contient la première version
Les heures utilisées, les factures à télécharger et une messagerie simple.

Ce qu'elle ne contient pas
Le paiement en ligne et l'application pour téléphone. Ils seront étudiés après l'été 2027.

Risques
- Les heures sont mal saisies : chacun les note avant le vendredi soir.
- Trop peu de volontaires : Karim Benali en contacte 6 pour en garder 3.$texte$),

  (13, 'Fiche projet Boussole : mieux ranger nos connaissances',
   'Projets', 'Karim Benali', '2026-12-03 10:00 Europe/Paris',
   '{"Boussole","documentation","projet"}',
   $texte$En une phrase
Boussole rassemble nos procédures au même endroit et leur donne un responsable.

Le constat
En novembre 2026, chacun a noté le temps passé à chercher une information : 3 heures par semaine et par personne en moyenne. L'objectif est de passer à 1 heure avant fin juin 2027.

L'équipe
Pilote : Karim Benali. Relecture : Léa Moreau. Décisions : Inès Valdoré.

Budget
3 500 euros hors taxes, surtout pour deux ateliers et un modèle de document commun.

Les étapes
1. Recenser les documents existants : terminé le 27 novembre 2026, 64 documents trouvés, dont 21 en double.
2. Supprimer les doublons et choisir une seule version : avant le 22 janvier 2027.
3. Réécrire les 10 procédures les plus utilisées : avant le 31 mars 2027.
4. Vérifier avec deux personnes extérieures à l'équipe : avril 2027.

Les règles retenues
- Une procédure tient sur une page.
- Elle a un responsable et une date de relecture.
- Elle est relue tous les 6 mois.

Comment on mesure
La même enquête d'une semaine est refaite en mars, puis en juin 2027.$texte$),

  (14, 'Réunion d''équipe du 7 décembre 2026',
   'Comptes rendus', 'Karim Benali', '2026-12-07 10:00 Europe/Paris',
   '{"réunion","équipe","décembre"}',
   $texte$Présents : Inès Valdoré, Sophie Martin, Léa Moreau, Karim Benali.
Durée : 45 minutes. Compte rendu écrit par Karim Benali.

1. Les réclamations de novembre
Nous avons reçu 4 réclamations, contre 7 en octobre. Trois venaient d'un retard de réponse et une d'une erreur sur une facture. Toutes ont reçu une réponse sous 2 jours ouvrés. Léa remarque que les retards arrivent surtout le vendredi après-midi, quand une seule personne lit les messages. Nous décidons qu'une permanence sera tenue chaque vendredi de 14 h à 17 h, à tour de rôle. Karim commence le 11 décembre, puis Léa le 18 décembre.

2. Les tarifs 2027
Inès présente la nouvelle grille. Le forfait Essentiel passe de 270 à 290 euros par mois, et le forfait Équipe de 1 100 à 1 150 euros. Le forfait Équilibre reste à 540 euros. Sophie prépare un modèle de courrier pour les clients actuels avant le 16 décembre. Elle rappelle que les nouveaux prix s'appliquent à la date anniversaire de chaque contrat, jamais avant.

3. La fermeture de fin d'année
Les bureaux ferment du 24 décembre au 1er janvier inclus. Chacun prévient ses clients avant le 15 décembre et leur donne la date de reprise : le lundi 4 janvier 2027. Pour une urgence, Inès reste joignable le 28 et le 29 décembre.

4. Le projet Boussole
Karim a recensé 64 documents, dont 21 en double. Il propose de commencer par les procédures de facturation, les plus consultées. L'équipe est d'accord. Léa relira les textes, à raison de deux par semaine.

5. Questions diverses
La salle de réunion sera repeinte les 21 et 22 décembre. Ces deux jours, les rendez-vous se font en visio. Sophie demande aussi que les notes de frais de décembre arrivent avant le 18, au lieu du 25, à cause de la fermeture.

Décisions
- Permanence le vendredi de 14 h à 17 h, dès le 11 décembre.
- Modèle de courrier sur les tarifs prêt pour le 16 décembre (Sophie).
- Clients prévenus de la fermeture avant le 15 décembre (tous).
- Notes de frais de décembre à remettre avant le 18 décembre (tous).

Prochaine réunion : lundi 14 décembre à 9 h 30.$texte$),

  (15, 'Comité du projet Atlas du 10 décembre 2026',
   'Comptes rendus', 'Léa Moreau', '2026-12-10 10:00 Europe/Paris',
   '{"Atlas","comité","décisions"}',
   $texte$Présents : Inès Valdoré, Léa Moreau, Sophie Martin, Karim Benali.
Durée : 1 heure. Compte rendu écrit par Léa Moreau.

1. Où en est le projet
Les maquettes sont prêtes à 80 %. Il manque l'écran des factures et la version pour téléphone de l'écran des heures. La date de validation, le 15 janvier 2027, est tenue. Nous avons dépensé 5 200 euros sur les 18 000 prévus.

2. Ce que les clients nous ont dit
Karim a montré les premières maquettes à 5 clients. Tous comprennent l'écran des heures en moins d'une minute. En revanche, 3 sur 5 n'ont pas trouvé comment télécharger une facture : le bouton était en bas de la page. Il passe en haut, à côté du montant. Deux clients demandent aussi un e-mail quand une nouvelle facture arrive. Nous acceptons cette idée, car elle prend seulement une journée de travail.

3. Le paiement en ligne
Deux clients l'ont demandé. Inès rappelle qu'il ne fait pas partie de la première version. L'ajouter maintenant coûterait environ 4 500 euros et repousserait l'ouverture de 5 semaines. Nous gardons la décision de départ : le sujet sera étudié après l'été 2027.

4. L'essai avec des volontaires
Il aura lieu du 8 au 26 février 2027, avec 3 clients. La Coopérative Valmirelle et le Studio Pommeraude ont dit oui. Karim cherche le troisième avant le 8 janvier, si possible un indépendant en forfait Essentiel. Chaque volontaire aura un appel de 20 minutes par semaine.

5. Le risque principal
Les heures sont parfois saisies avec une semaine de retard. Dans l'espace en ligne, un client verrait donc un chiffre faux. À partir du 4 janvier 2027, chacun saisit ses heures avant le vendredi à 18 h. Sophie vérifie le lundi matin et relance les retardataires.

Décisions
- Bouton de téléchargement placé en haut de l'écran des factures (Léa, 18 décembre).
- E-mail automatique à chaque nouvelle facture, ajouté à la première version.
- Pas de paiement en ligne dans la première version.
- Troisième volontaire trouvé avant le 8 janvier (Karim).

Prochain comité : jeudi 14 janvier 2027 à 14 h.$texte$),

  (16, 'Point trimestriel avec la Coopérative Valmirelle',
   'Comptes rendus', 'Léa Moreau', '2026-12-11 10:00 Europe/Paris',
   '{"Valmirelle","client","trimestre"}',
   $texte$Client : Coopérative Valmirelle, vente de produits locaux, 14 salariés.
Date : 11 décembre 2026, en visio, 1 heure.
Présents : Maud Ferrandelle, gérante de la coopérative, et Léa Moreau.
Ce compte rendu a été relu par le client, qui accepte qu'il soit partagé dans l'équipe.

1. Le bilan du trimestre
La coopérative a un forfait Équipe de 20 heures par mois. Elle a utilisé 17 heures en octobre, 20 en novembre et 15 au 11 décembre. Le planning des livraisons, mis en place en octobre, fonctionne bien : les livraisons en retard sont passées de 12 à 4 par mois. Maud Ferrandelle est satisfaite de la réactivité de l'équipe.

2. Ce qui pose encore problème
Les commandes des restaurants arrivent par trois chemins : téléphone, e-mail et messages. Deux commandes ont été oubliées en novembre. L'équipe de la coopérative recopie aussi chaque commande dans un tableau, ce qui prend environ 5 heures par semaine.

3. Ce que nous proposons
Un formulaire de commande unique, envoyé aux 22 restaurants clients. Les réponses rempliront le tableau automatiquement. Léa prépare une première version. La coopérative la teste avec 4 restaurants pendant deux semaines, avant de l'envoyer à tous.

4. La formation
Deux nouveaux salariés arrivent en février. Maud Ferrandelle demande un atelier d'une demi-journée sur le planning des livraisons. Il est fixé au mardi 9 février 2027 au matin, pour 6 personnes. Il coûte 420 euros hors taxes, en plus du forfait.

5. Le projet Atlas
La coopérative accepte de tester l'espace client en ligne du 8 au 26 février. Elle voudrait surtout suivre ses heures sans avoir à nous écrire.

Décisions et suites
- Première version du formulaire de commande : 15 janvier 2027 (Léa).
- Liste des 4 restaurants pilotes : 8 janvier 2027 (Maud Ferrandelle).
- Atelier du 9 février confirmé, devis envoyé avant le 18 décembre (Léa).
- Forfait Équipe gardé pour 2027, au nouveau tarif de 1 150 euros par mois à la date anniversaire du contrat.

Prochain point trimestriel : vendredi 12 mars 2027 à 10 h.$texte$),

  (17, 'Réunion de lancement avec le Studio Pommeraude',
   'Comptes rendus', 'Karim Benali', '2026-12-02 10:00 Europe/Paris',
   '{"Pommeraude","lancement","client"}',
   $texte$Client : Studio Pommeraude, création graphique, 5 personnes.
Date : 1er décembre 2026, sur place, 1 h 30.
Présents : Elias Roncevert, cofondateur du studio, Léa Moreau et Karim Benali.
Ce compte rendu a été relu par le client, qui accepte qu'il soit partagé dans l'équipe.

1. Le besoin
Le studio a doublé son nombre de projets en un an, mais son organisation n'a pas changé. Chaque graphiste suit ses projets dans son propre carnet. Résultat : personne ne sait qui est disponible, et trois projets ont été livrés en retard cet automne. Elias Roncevert veut savoir, chaque lundi matin, qui travaille sur quoi et quels projets risquent de déborder.

2. Ce qui a déjà été essayé
Un tableau commun a été créé au printemps, puis abandonné au bout d'un mois. Il demandait trop de détails : 18 colonnes à remplir par projet. L'équipe ne veut plus d'un outil compliqué.

3. L'accompagnement choisi
Le studio prend le forfait Équilibre, 8 heures par mois, avec un engagement de 12 mois à partir du 4 janvier 2027. Karim Benali est le consultant référent. Léa Moreau l'accompagne pendant les trois premiers mois.

4. La méthode
Nous commençons petit. Un tableau de 5 colonnes seulement : projet, personne, étape, date de livraison et alerte. Un point d'équipe de 15 minutes a lieu chaque lundi à 9 h, sans ordinateur. Après 4 semaines, nous regardons ce qui manque avant d'ajouter quoi que ce soit.

5. À quoi verrons-nous que c'est réussi ?
Elias Roncevert donne deux repères : aucun projet livré en retard au deuxième trimestre 2027, et moins de 10 minutes par semaine et par personne pour tenir le tableau à jour.

Décisions et suites
- Proposition envoyée avant le 4 décembre (Karim).
- Liste des projets en cours, 11 à ce jour, transmise avant le 18 décembre (Elias Roncevert).
- Premier tableau prêt pour le 4 janvier 2027 (Karim).
- Le studio est volontaire pour essayer Atlas en février 2027.

Prochain rendez-vous : lundi 1er février 2027 à 9 h, sur place, pour le bilan des 4 premières semaines.$texte$),

  (18, 'Atelier « nos relances clients » du 17 décembre 2026',
   'Comptes rendus', 'Léa Moreau', '2026-12-17 10:00 Europe/Paris',
   '{"atelier","relance","organisation"}',
   $texte$Présents : Sophie Martin, Léa Moreau, Karim Benali.
Durée : 2 heures. Compte rendu écrit par Léa Moreau.
But : comprendre pourquoi nos factures sont payées en retard, et décider de trois changements au maximum. Aucun client n'est nommé dans ce document.

1. Les chiffres
Sophie a regardé les 48 factures envoyées de septembre à novembre 2026. 35 ont été payées à temps, soit 73 %. 9 ont eu moins de 15 jours de retard, et 4 ont dépassé 15 jours. Le délai moyen de paiement est de 34 jours, pour une limite de 30.

2. Les causes trouvées
Dans 6 cas sur 13, la facture était arrivée à la mauvaise personne : elle avait été envoyée au contact du projet, et non à celui qui paie. Dans 4 cas, le client attendait un numéro de commande qui manquait sur la facture. Pour les 3 derniers, le client avait des difficultés d'argent. La plupart des retards viennent donc de nous, et se règlent facilement.

3. Ce qui marche déjà
L'appel du consultant référent est le plus efficace : après un appel, les factures sont payées en 6 jours en moyenne. Karim remarque pourtant que ces appels sont souvent repoussés, car ils mettent mal à l'aise. Léa propose un court guide de conversation avec trois phrases pour commencer, et une question simple : « Est-ce que quelque chose bloque de votre côté ? »

4. Les trois changements
D'abord, demander dès le premier rendez-vous qui reçoit les factures et s'il faut un numéro de commande. Ensuite, réserver un moment fixe pour les appels, le mardi de 11 h à 12 h. Enfin, envoyer un rappel aimable 5 jours avant la date limite, et plus seulement après.

Décisions
- Deux questions ajoutées à la fiche client avant le 8 janvier 2027 (Sophie).
- Créneau d'appels le mardi de 11 h à 12 h, à partir du 5 janvier 2027 (Léa et Karim).
- Rappel 5 jours avant la date limite, testé de janvier à mars 2027 (Sophie).
- Guide de conversation écrit avant le 15 janvier 2027 (Léa).

Objectif : 85 % de factures payées à temps au premier trimestre 2027. Bilan le jeudi 8 avril 2027.$texte$),

  (19, 'Dossier client : Atelier Brivelune',
   'Dossiers clients', 'Léa Moreau', '2026-12-15 10:00 Europe/Paris',
   '{"Brivelune","ébénisterie"}',
   $texte$CONFIDENTIEL - dossier personnel de Léa Moreau

Client : Atelier Brivelune, ébénisterie, 3 personnes.
Gérante : Nora Quillembel. Elle préfère être appelée le mardi après 17 h, jamais par message.

Contrat
Forfait Équilibre avec une remise exceptionnelle de 15 %, accordée par Inès Valdoré jusqu'au 30 juin 2027. Prix payé : 459 euros hors taxes par mois au lieu de 540.

Impayé
4 mois de retard, soit 1 836 euros hors taxes. Un échéancier a été signé le 14 décembre 2026 : 3 versements de 612 euros, les 10 janvier, 10 février et 10 mars 2027.

Situation
Un gros chantier d'hôtel a été annulé en septembre. La trésorerie devrait revenir à la normale en avril.

Projet confidentiel
Nora Quillembel veut céder l'atelier à son associé, Tibor Lancelune, avant septembre 2027. Ses salariés ne le savent pas encore. Ne pas en parler au téléphone de l'atelier.

À faire
- Vérifier le premier versement le 11 janvier.
- Préparer une liste des contrats en cours pour la cession, avant fin février.$texte$),

  (20, 'Dossier client : Cabinet Orsévia',
   'Dossiers clients', 'Karim Benali', '2026-12-16 10:00 Europe/Paris',
   '{"Orsévia","architecture"}',
   $texte$CONFIDENTIEL - dossier personnel de Karim Benali

Client : Cabinet Orsévia, architecture d'intérieur, 6 personnes.
Dirigeant : Basile Montferrine.

Budget
14 400 euros hors taxes pour 2027, soit 1 200 euros par mois. Il peut monter jusqu'à 16 000 euros si le planning des chantiers est prêt avant mai. Ne pas le dire au client : c'est lui qui l'a laissé échapper en rendez-vous.

Litige
Désaccord avec son ancien prestataire, la société Kelvaro, qui lui réclame 3 200 euros. Son avocat lui conseille de ne rien payer avant la médiation du 18 février 2027.

Projet confidentiel
Ouverture d'une seconde agence à l'automne 2027, avec 2 embauches. L'annonce à l'équipe est prévue le 3 mai 2027.

Points d'attention
Basile Montferrine décide vite, mais change souvent d'avis. Toujours confirmer par écrit. Il a déjà quitté deux prestataires pour des retards.

À faire
- Envoyer le planning des chantiers avant le 29 janvier.
- Refaire le point après la médiation, le 19 février.$texte$);

do $chargement$
declare
  personne text;
  trouves uuid[];
begin
  -- 1. Les comptes : l'administrateur par son rôle, les deux autres par leur nom.
  foreach personne in array array['Administrateur', 'Léa Moreau', 'Karim Benali'] loop
    select array_agg(p.id) into trouves
    from public.profils p
    where case when personne = 'Administrateur' then p.role = 'administrateur'
          else p.role = 'collaborateur'
               and public.nom_a_comparer(p.nom) = public.nom_a_comparer(personne) end;
    if trouves is null then
      raise exception 'Rien n''est chargé. Compte introuvable : %. Créez-le d''abord dans l''application.', personne;
    elsif cardinality(trouves) > 1 then
      raise exception 'Rien n''est chargé. Il y a % comptes « % ». Gardez-en un seul.',
        cardinality(trouves), personne;
    end if;
    update demonstration set auteur_id = trouves[1] where auteur = personne;
  end loop;

  -- 2. Les espaces de Léa et de Karim : leurs dossiers y sont rangés.
  select string_agg(distinct d.auteur, ' et ') into personne
  from demonstration d
  where d.categorie = 'Dossiers clients'
    and not exists (
      select 1 from public.espaces_personnels e where e.proprietaire_id = d.auteur_id
    );
  if personne is not null then
    raise exception 'Rien n''est chargé. Espace personnel à créer dans l''application : %.', personne;
  end if;

  -- 3. Les catégories absentes. « Dossiers clients » existe depuis la migration 0006.
  insert into public.categories (nom)
  select distinct d.categorie
  from demonstration d
  where d.categorie <> 'Dossiers clients'
    and not exists (
      select 1 from public.categories c
      where public.nom_a_comparer(c.nom) = public.nom_a_comparer(d.categorie)
    );

  -- 4. Les documents.
  update demonstration d
  set deja_la = exists (select 1 from public.documents x where x.id = d.id);

  insert into public.documents as x
    (id, auteur_id, titre, texte, categorie_id, mots_cles, visibilite, ajoute_le)
  select d.id, d.auteur_id, d.titre, d.texte, c.id, d.mots_cles,
         case when c.reservee then 'personnel' else 'partage' end, d.ajoute_le
  from demonstration d
  join public.categories c on case
    when d.categorie = 'Dossiers clients' then c.reservee
    else not c.reservee and public.nom_a_comparer(c.nom) = public.nom_a_comparer(d.categorie)
  end
  order by d.numero
  on conflict (id) do update set
    auteur_id = excluded.auteur_id,
    titre = excluded.titre,
    texte = excluded.texte,
    categorie_id = excluded.categorie_id,
    mots_cles = excluded.mots_cles,
    ajoute_le = excluded.ajoute_le,
    format = 'texte',
    fichier = null,
    nom_fichier = null,
    modifie_par = null,
    modifie_le = null;

  if (select count(*) from public.documents x join demonstration d on d.id = x.id) <> 20 then
    raise exception 'Rien n''est chargé. Les 20 documents ne sont pas tous là.';
  end if;
end;
$chargement$;

-- Résultat attendu : 20 lignes.
select
  d.numero as "N°",
  case when d.deja_la then 'Remis à l''état de départ' else 'Ajouté' end as "Résultat",
  x.titre as "Titre",
  c.nom as "Catégorie",
  p.nom as "Auteur",
  case x.visibilite when 'partage' then 'Partagé' else 'Personnel' end as "Visibilité"
from demonstration d
join public.documents x on x.id = d.id
join public.categories c on c.id = x.categorie_id
join public.profils p on p.id = x.auteur_id
order by d.numero;

commit;
