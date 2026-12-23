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
