---
title: "Un utilisateur choisit un nouveau mot de passe par e-mail"
type: feature
ticket: 8
created: '2026-12-24'
status: built
baseline_revision: '45681de81f41c605fb4c0d7e13eed0478010be3c'
route: full
route_source: auto
risk: high
review: thorough
review_source: auto
lenses_ran: [blind-hunter, edge-case-hunter, verification-gap, intent-alignment]
review_loop_iteration: 0
context: [docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-41, E01-REQ-42, E01-REQ-43, E01-REQ-44, E01-REQ-45, E01-REQ-46, INV-22, INV-23, INV-24, INV-30

**Problem:** Une personne qui oublie son mot de passe perd l'accès à son compte.

**Approach:** Supabase crée un lien à usage unique, Resend le transporte, et notre page le consomme seulement au clic sur « Enregistrer ».

## Boundaries & Constraints

**Always:** INV-22, INV-23, INV-24, INV-30. Les cas à vérifier sont ceux du tableau « Verification » de la [fiche](story-un-utilisateur-choisit-un-nouveau-mot-de-passe-par-e-mail.md).

**Never:** utiliser la clé `service_role` ; dire si un compte existe ; changer le code de l'espace ; construire la tâche 9.

</frozen-after-approval>

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/0005_demandes_de_lien.sql` -- table fermée et fonction `compter_demande_lien`, 3 demandes par heure
- [x] `supabase/verifications/0005_demandes_de_lien.sql` -- 20 contrôles
- [x] `supabase/emails/mot-de-passe-oublie.html` -- texte de l'e-mail, à copier dans Supabase
- [x] `src/lib/donnees/mot-de-passe.ts`, `src/lib/supabase/sans-session.ts` -- demande, puis changement
- [x] `src/app/(acces)/mot-de-passe-oublie/`, `src/app/(acces)/nouveau-mot-de-passe/`, `src/app/(acces)/actions.ts` -- les deux étapes
- [x] `src/app/(acces)/connexion/`, `src/lib/supabase/proxy.ts` -- lien, message de succès, pages ouvertes à tous
- [x] `tests/mot-de-passe-oublie.test.ts` -- cas de la fiche et pannes
- [x] Réglages Supabase et Resend, migration, essais à l'écran -- par le porteur de projet

**Acceptance Criteria:** ceux de la fiche.

## Implementation Notes

- La session ouverte par le lien reste dans la mémoire du serveur : aucun cookie n'est écrit, donc le lien ne connecte personne.
- L'adresse n'est pas envoyée à la table des demandes : seulement une empreinte, calculée avec `SECRET_CODES_ESPACE`.
- Un envoi refusé par Supabase (trop rapproché, ou Resend mal réglé) affiche le message habituel, car il ne se produit que si le compte existe. Le journal du serveur en garde le code.
- 2026-12-25 : un mot de passe identique à l'ancien est refusé. Le lien étant déjà consommé, `src/lib/comptes/reprise.ts` permet de réessayer 10 minutes sur la même page (AD-12, règle 5). Si la page est abandonnée, l'accès ouvert reste dans Supabase, mais personne n'en possède la clé.
- 2026-12-25, adresse refusée : si le navigateur remplit la case avant que React soit prêt, React la croyait vide, l'effaçait à la frappe suivante, et l'adresse vide était dite « non valide ». Reproduit dans Edge, avec un remplissage simulé ; corrigé dans `champ.tsx`. Rien ne prouve que ce soit exactement le cas rencontré par le porteur de projet.
- 2026-12-25, erreurs qui restaient affichées : elles n'étaient recalculées qu'à l'envoi. Corrigé dans `formulaire-compte.tsx` et les deux formulaires du code.
- 2026-12-25, hors de la story (1.6 et 1.7) : sans réponse du serveur, « Verrouiller maintenant » rouvrait l'écran, puis l'avertissement cachait le message d'erreur. L'espace reste maintenant masqué, et le verrouillage est redemandé toutes les 3 secondes. Depuis la relecture du 26 décembre, recharger la page ne les arrête plus.
- État ajouté, validé le 2026-12-26 : « Le changement n'a pas pu se terminer, et ce lien a déjà servi. Demandez-en un nouveau. »
- Limite connue : une personne qui appelle la fonction directement peut remplir la table d'empreintes inventées. Elles sont effacées après une heure, et ne bloquent aucune vraie adresse.
- Le point d'arrêt « approuver le plan » a été passé : le porteur de projet a demandé de commencer. Il valide la fiche et les textes avant le commit.

## Review Triage Log

Revue par quatre relecteurs indépendants le 26 décembre, à la demande du porteur de projet : voir « Code Review ». Avant cela, l'IA avait seulement relu elle-même son travail.

## Verification

- **25 décembre, après corrections :** 138 tests automatiques sur 138 ; lint, types et construction sans erreur ; 99 essais à l'écran sur 99 dans Edge avec un faux Supabase. SQL inchangé.
- 24 décembre : 133 tests automatiques sur 133 ; lint, types et construction sans erreur.
- SQL sur une base locale : 0001 18/18, 0002 16/16, 0003 50/50, 0005 20/20.
- Essais à l'écran avec un faux Supabase : 27 nouveaux et 58 anciens, tous réussis.
- Essais du porteur de projet avec le vrai projet Supabase, les 25 et 26 décembre : tous réussis. Story validée.
- Vérifié par le porteur de projet : l'envoi réel de l'e-mail. Non vérifié : le refus du lien après 30 minutes.

## Code Review

### 2026-12-26

Relecture du commit `6cff64f` par quatre relecteurs indépendants : blind-hunter, edge-case-hunter, verification-gap, intent-alignment. 60 remarques brutes, vérifiées en lisant le code ; rien n'a été reproduit à l'écran.

**0 `decision-needed`, 9 `patch`, 5 `defer`, 3 rejetées.** Les 9 corrections sont faites le 26 décembre, avec l'accord du porteur de projet. Les 5 points reportés sont dans le suivi du sprint 2.

- [x] [Review][Patch] (medium) Un envoi refusé par Resend (erreur 500 à 504) affiche « Impossible d'envoyer le lien » seulement si le compte existe ; le test simulait une erreur que la bibliothèque ne produit jamais [src/lib/donnees/mot-de-passe.ts:56]
- [x] [Review][Patch] (medium) Verrouillage sans réponse, plusieurs onglets : les autres sont prévenus après la réponse du serveur, peuvent rouvrir l'espace, et peuvent arrêter ou fausser les nouveaux essais [src/components/espace/contexte-espace.tsx:161,247,295]
- [x] [Review][Patch] (medium) Code tapé pendant un verrouillage en attente : l'essai suivant est perdu, ou reverrouille un espace rouvert ; pendant un blocage, un code faux rouvre l'écran [src/components/espace/contexte-espace.tsx:173-192,245]
- [x] [Review][Patch] (medium) Serveur qui ne répond jamais, ou verrouillage après « existe déjà » : ni message, ni nouvel essai [src/components/espace/contexte-espace.tsx:159,165,176]
- [x] [Review][Patch] (medium) Sur téléphone et tablette, le message « le serveur ne répond pas » reste caché dans le menu fermé [src/components/espace/coffre.tsx:88]
- [x] [Review][Patch] (medium) Les 10 minutes de la reprise repartent à zéro à chaque mot de passe identique [src/lib/donnees/mot-de-passe.ts:96]
- [x] [Review][Patch] (medium) « Mot de passe modifié » s'affiche même si la fermeture des sessions n'est pas confirmée [src/lib/donnees/mot-de-passe.ts:102]
- [x] [Review][Patch] (medium) Tests manquants : verrouillage, effacement des erreurs, panne de fermeture, lien de l'e-mail, pages ouvertes à une personne connectée, texte du message de succès, et attente calculée dans le script 0005 [tests/, supabase/verifications/0005_demandes_de_lien.sql]
- [x] [Review][Patch] (low) Documents faux : critères de la 1.8 non cochés, et empreintes effacées « après une heure » alors qu'elles le sont à la demande suivante [docs/epics.md:272, docs/ARCHITECTURE.md:240]
- [x] [Review][Defer] Temps de réponse peut-être plus long si le compte existe [src/lib/donnees/mot-de-passe.ts:50] — deferred: non mesuré ; l'inscription dit déjà qu'une adresse a un compte
- [x] [Review][Defer] Une demande compte même si aucun e-mail ne part ; un tiers peut bloquer une adresse pendant une heure [supabase/migrations/0005_demandes_de_lien.sql:74] — deferred: limite voulue, à revoir avant la mise en ligne
- [x] [Review][Defer] Mot de passe refusé par Supabase, ou coupure pendant le changement : lien perdu et message peu clair [src/lib/donnees/mot-de-passe.ts:87,95] — deferred: rare, un nouveau lien suffit après une coupure
- [x] [Review][Defer] Nettoyage des demandes sans index adapté [supabase/migrations/0005_demandes_de_lien.sql:59] — deferred: sans effet visible avec peu de comptes ; demanderait une migration 0006
- [x] [Review][Defer] Remplissage par Edge et nouvel essai de la page sans test automatique [src/components/champ.tsx:48] — deferred: demande d'installer un outil de test de page

**Rejected**

- Utiliser le lien de A déconnecte B dans le même navigateur : false — voulu ; sinon la page de connexion renverrait vers l'accueil de B, sans dire que le mot de passe a changé.
- Message de verrouillage lu deux fois sur ordinateur : false — la fenêtre du code rend le reste de la page inactif.
- Recharger la page arrête les nouveaux essais : jugé acceptable, à tort. Le relecteur du verrouillage a montré que l'espace réapparaissait ; corrigé.

**Relecture du verrouillage après correction** (un relecteur indépendant, deux passes, le 26 décembre)

- Première passe : 3 défauts graves (page rechargée ou onglet neuf qui réaffiche l'espace, page préparée avant un verrouillage, demande sans fin qui bloque tous les onglets), 3 moyens, 4 faibles. Neuf corrigés ; l'ordre des demandes sans « https » est une limite acceptée.
- Seconde passe : les neuf corrections sont confirmées. Six défauts plus rares : cinq corrigés, le sixième (code juste abandonné, exécuté tard par la base) réduit et noté comme limite. Pas de troisième passe.
- Les demandes de l'espace passent maintenant par `src/app/api/espace/route.ts` : une action serveur ne peut pas être abandonnée. La logique est dans `src/lib/espace/suivi.ts`, testée sans écran.
