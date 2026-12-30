# NexaMind AI — Suivi du sprint 6

> **Objectif :** la recherche comprend le sens des mots, à un coût limité.
> **Fin conseillée :** 11 janvier 2027. C'est un repère : la qualité passe avant.
> **Mis à jour le :** 30 décembre 2026. **Le premier lot (4.1a, 4.1b, 4.2) est terminé et validé** : migration 0013 lancée, vérification 112 « OK » sur 112, 8 essais réussis sur 8 avec le vrai Gemini. Suite : 4.3 et 4.4.

Les critères de chaque story sont dans [epics.md](epics.md#sprint-6). Les états et les règles de la formation sont les mêmes que dans le [suivi du sprint 1](suivi-sprint-1.md#les-états).

## Les stories

| Story | État | Fiche détaillée |
|---|---|---|
| **4.1a** Préparer un nouveau document | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-recherche/tickets/story-un-nouveau-document-est-prepare-pour-l-ia.md) |
| **4.1b** Préparer à nouveau un document modifié ou en erreur | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-recherche/tickets/story-un-document-modifie-ou-en-erreur-est-prepare-a-nouveau.md) |
| **4.2** Limiter le coût de l'IA | **Terminée** | [Validée](../_bmad-output/initiative-nexamind-ai/tickets/epic-recherche/tickets/story-le-cout-de-l-ia-est-limite.md) |
| **4.3** Préparer les documents déjà présents | À faire | À écrire |
| **4.4** Chercher par le sens | À faire | À écrire |

## Premier lot : préparer les documents et limiter le coût (4.1, 4.2)

### Ce que je dois faire, dans cet ordre

| # | Où | Ce que je fais | Ce que je dois voir |
|---|---|---|---|
| 1 | — | Faire relire la [migration 0013](../supabase/migrations/0013_preparation_ia.sql) | Un accord, ou des remarques à donner à l'IA |
| 2 | Supabase, SQL Editor | La lancer en entier, une seule fois | « Success » |
| 3 | Supabase, SQL Editor | Lancer la [vérification 0013](../supabase/verifications/0013_preparation_ia.sql) | « OK » sur 112 lignes |
| 4 | VS Code | Arrêter l'application ([commande plus bas](#arrêter-lapplication)), puis `npm.cmd start`. La nouvelle version est déjà construite par l'IA | L'application s'ouvre |
| 5 | Application | Mes essais 1 à 6 | Tableau ci-dessous |
| 6 | VS Code | Abaisser les limites (voir plus bas), puis `npm.cmd run build` et `npm.cmd start` | L'application s'ouvre |
| 7 | Application | Mes essais 7 et 8 | Tableau ci-dessous |
| 8 | VS Code | **Remettre les vraies limites**, puis `npm.cmd run build` et `npm.cmd start` | L'application s'ouvre |

**La migration d'abord :** sans elle, la nouvelle version marche, mais n'affiche aucun statut et ne prépare rien. Si un message d'erreur apparaît à l'étape 2 ou 3, je m'arrête et je le montre à l'IA.

### Arrêter l'application

Fermer le terminal avec la corbeille n'arrête pas toujours l'application. Avant chaque redémarrage, je lance d'abord cette commande dans un terminal PowerShell :

```powershell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000 -State Listen).OwningProcess -Force
```

Elle arrête le programme qui utilise le port 3000. Si elle affiche une erreur, l'application était sans doute déjà arrêtée.

### Mes 8 essais

Une fenêtre normale pour Léa, une fenêtre privée pour Karim. **Karim n'ajoute et ne modifie aucun document avant l'essai 8** : cet essai a besoin d'un compte qui n'a rien préparé ce jour-là. Les essais 7 et 8 se font le même jour que l'essai 1. Données inventées seulement.

| # | Ce que je fais | Ce que je dois voir | Résultat |
|---|---|---|---|
| 1 | Léa ajoute un texte partagé de quelques lignes, et reste sur sa page | « En préparation », et le texte se lit déjà. Puis « Prêt » en moins d'une minute, sans recharger | Réussi |
| 2 | Léa change une phrase de ce document et enregistre | « En préparation », puis « Prêt » | Réussi |
| 3 | Léa ouvre son espace et ajoute un dossier client personnel | « En préparation », puis « Prêt » | Réussi |
| 4 | Léa copie l'adresse de ce dossier. Karim, son espace ouvert, l'ouvre dans sa fenêtre | « Page introuvable » | Réussi |
| 5 | J'arrête l'application. Dans `.env.local`, j'ajoute `#` au début de la ligne `GEMINI_API_KEY`, j'enregistre, puis `npm.cmd start`. Léa ajoute un texte partagé | « Erreur », « l'IA ne répond pas pour le moment » et « Réessayer ». Le texte se lit | Réussi |
| 6 | J'arrête l'application, je retire le `#`, j'enregistre, puis `npm.cmd start`. Léa clique sur « Réessayer » | « En préparation », puis « Prêt » | Réussi |
| 7 | Limites abaissées. Léa ajoute un texte partagé | Le document est enregistré et lisible. « Erreur » : « La limite de préparations est atteinte pour aujourd'hui. » | Réussi |
| 8 | Karim ajoute son premier texte partagé du jour, puis cherche un mot dans la bibliothèque | Le document est enregistré. « Erreur » : même message que Léa. La recherche marche | Réussi |

### Abaisser les limites, puis les remettre

Un seul fichier : [src/lib/ia/reglages.ts](../src/lib/ia/reglages.ts).

| Ligne | Vraie valeur, à remettre | Pour les essais 7 et 8 |
|---|---|---|
| 8 | `export const PREPARATIONS_PAR_JOUR = 30;` | `export const PREPARATIONS_PAR_JOUR = 1;` |
| 9 | `export const PLAFOND_PAR_JOUR = 1;` | `export const PLAFOND_PAR_JOUR = 0;` |

Les deux changements se font en une seule fois : Léa a déjà préparé un document, elle est donc arrêtée par la première ; Karim n'en a préparé aucun, il est arrêté par la seconde. **Avant le commit,** un test automatique échoue si une vraie valeur n'est pas revenue, et l'IA le relance.

### À savoir

- **Une nouvelle clé :** `SUPABASE_SECRET_KEY`, dans `.env.local`. Elle reste sur le serveur. La base ne lui permet que cinq fonctions sur les nouvelles tables. Mais Supabase lui donne d'office l'accès aux fichiers et aux comptes : si elle fuit, je la remplace aussitôt dans Supabase.
- **Longs textes :** avec l'offre gratuite de Google, plus de 30 pages environ prennent plus d'une minute. Le plus long texte permis prend 5 à 7 minutes, en restant « En préparation ».
- **Les documents déjà présents** n'affichent aucun statut jusqu'à la 4.3, sauf si je change leur titre ou leur texte.
- **Changer le titre** prépare aussi le document à nouveau : l'IA lit le titre avec le texte. Changer la catégorie ou les mots-clés, non.
- **Chaque préparation commencée compte** dans les 30 du jour, « Réessayer » compris.
- **Dans la liste,** un document en erreur montre aussi la raison et « Réessayer ».
- **Textes ajoutés par l'IA, validés le 30 décembre :** « Préparation en cours… L'IA pourra bientôt utiliser ce document. Vous pouvez déjà le lire. », « Ce document n'a pas pu être préparé : l'IA ne répond pas pour le moment. Il reste lisible. », « … : l'IA reçoit trop de demandes. Réessayez dans quelques minutes. », « … : votre espace personnel s'est verrouillé pendant la préparation. », « … : la préparation s'est arrêtée. », « La limite de préparations est atteinte pour aujourd'hui. Ce document est enregistré et lisible, mais l'IA ne peut pas encore l'utiliser. Réessayez demain. », « Impossible de relancer la préparation. Vérifiez votre connexion puis réessayez. »
- **Une seule phrase pour les deux limites :** tous lisent la raison d'un document partagé. Dire « la limite de Léa » laisserait deviner son activité personnelle.
- **Pas vérifié en vrai :** deux demandes exactement au même moment. La base les fait passer l'une après l'autre (relu, mais pas essayé avec deux connexions).
