# Points reportés par les revues

- source_plan: `tickets/epic-comptes-et-espaces/tickets/story-un-nouveau-collaborateur-cree-son-compte-plan.md`
  summary: **Réglé le 23 décembre** (texte validé : « Trop d'essais. Patientez quelques minutes puis réessayez. »). Trop d'essais d'inscription ou de connexion : l'écran disait de vérifier le réseau.
  evidence: Supabase répond 429, qui était traité comme `ERREUR_INTERNE` dans `src/lib/donnees/comptes.ts`.

- source_plan: `tickets/epic-comptes-et-espaces/tickets/story-un-nouveau-collaborateur-cree-son-compte-plan.md`
  summary: **Réglé le 23 décembre** (accents refusés, 64 caractères au maximum). Un mot de passe accentué de moins de 72 caractères pouvait être refusé avec un message faux.
  evidence: La limite de Supabase est de 72 octets, et un « é » en compte 2 (`src/lib/comptes/validation.ts`).

- source_plan: `tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-se-connecte-et-les-pages-sont-protegees-plan.md`
  summary: Jeton périmé et Supabase injoignable : l'écran d'erreur peut arriver après environ 50 secondes.
  evidence: `_refreshAccessToken` réessaie pendant 25 s, dans le portier puis dans la page. Lu dans le code, pas mesuré.

- source_plan: `tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-se-connecte-et-les-pages-sont-protegees-plan.md`
  summary: Les cookies de session peuvent être lus par un script de la page.
  evidence: Gravité moyenne, non vérifiée. À trancher avec AD-6 : si l'envoi de fichiers depuis le navigateur n'a pas besoin de la session, passer les cookies en `httpOnly`.

- source_plan: `tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-choisit-un-nouveau-mot-de-passe-par-e-mail-plan.md`
  summary: La réponse à une demande de lien est peut-être plus lente si le compte existe.
  evidence: Non mesuré ; l'inscription dit déjà qu'une adresse a un compte (`src/lib/donnees/mot-de-passe.ts`).

- source_plan: `tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-choisit-un-nouveau-mot-de-passe-par-e-mail-plan.md`
  summary: **À revoir avant une vraie mise en ligne.** Une demande de lien compte même si aucun e-mail ne part, et un tiers qui connaît une adresse peut bloquer ses demandes pendant une heure.
  evidence: La limite est par adresse, sans tenir compte de qui demande (`supabase/migrations/0005_demandes_de_lien.sql`).

- source_plan: `tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-choisit-un-nouveau-mot-de-passe-par-e-mail-plan.md`
  summary: Message peu clair si Supabase refuse le nouveau mot de passe, ou si le réseau coupe pendant le changement : il faut un nouveau lien.
  evidence: Le lien est consommé avant le changement (`src/lib/donnees/mot-de-passe.ts`).

- source_plan: `tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-choisit-un-nouveau-mot-de-passe-par-e-mail-plan.md`
  summary: **À revoir avant une vraie mise en ligne.** Le nettoyage des demandes de lien n'a pas d'index adapté.
  evidence: Sans effet visible avec peu de comptes ; demanderait une migration 0006.

- source_plan: `tickets/epic-comptes-et-espaces/tickets/story-un-utilisateur-choisit-un-nouveau-mot-de-passe-par-e-mail-plan.md`
  summary: Le remplissage par Edge et le nouvel essai de la page n'ont pas de test automatique.
  evidence: Il faudrait installer un outil de test de page (`src/components/champ.tsx`).

- source_plan: `tickets/epic-bibliotheque/tickets/plan-lot-1-bibliotheque.md`
  summary: **Réglé le 27 décembre** avec la story 2.6 (`src/components/garde-saisie.tsx`). Quitter le formulaire d'ajout avec une saisie en cours ne demande pas « Quitter sans enregistrer ? ».
  evidence: EXPERIENCE.md, écran 8, le prévoit ; aucun critère des stories 2.1 à 2.3 ne le demande. « Annuler » et le menu quittent la page sans prévenir. Décision du porteur de projet, 2026-12-27 : à construire avec la story 2.6.

- source_plan: `tickets/epic-bibliotheque/tickets/plan-lot-3-modifier-supprimer.md`
  summary: Un fichier dont l'effacement échoue reste dans Supabase sans nettoyage. Personne ne peut le lire.
  evidence: `effacerFichier` (`src/lib/donnees/documents.ts`) note l'échec sans le nom du fichier. AD-7 prévoit « il sera nettoyé ensuite » ; ARCHITECTURE.md reporte ce nettoyage. Un fichier sans document se retrouve en comparant `storage.objects` et `documents`.

- source_plan: `tickets/epic-bibliotheque/tickets/plan-lot-4-dossiers-personnels.md`
  summary: **À revoir avant une vraie mise en ligne.** En appelant Supabase sans l'application, l'auteur peut créer, espace ouvert, un lien de téléchargement de longue durée. Ce lien marche ensuite sans code.
  evidence: Supabase vérifie le droit à la création du lien, et laisse choisir sa durée. L'application demande 60 secondes (`src/lib/donnees/documents.ts`). Il faut déjà avoir l'espace ouvert, donc le droit de télécharger le fichier.
