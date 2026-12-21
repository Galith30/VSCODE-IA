---
name: NexaMind AI — version B
status: draft
updated: 2026-12-21
sources:
  - "Texte fourni par le porteur de projet, 2026-12-21"
  - "Captures d'écran des maquettes du formateur (cours vidéo), 2026-12-21"
  - EXPERIENCE1.md
---

# NexaMind AI — Système visuel, version B (DESIGN1.md)

> **À quoi sert ce document :** c'est une **deuxième proposition** d'identité visuelle, à comparer avec la version A ([DESIGN.md](DESIGN.md)). Elle va avec [EXPERIENCE1.md](EXPERIENCE1.md) et avec les [maquettes de la version B](maquettes-b/index.html).
> **D'où vient le contenu :** les parties 1 à 4 reprennent fidèlement le texte fourni par le porteur de projet le 2026-12-21. La partie 5 donne les contrôles d'accessibilité et les écarts, **sans corriger le texte d'origine**. Les maquettes B appliquent déjà les corrections de la partie 5, signalées comme telles.

## Mots utiles

| Mot | Sens simple |
|---|---|
| **Token** (jeton) | Une valeur nommée, réutilisée partout : par exemple « couleur primaire = #4F46E5 ». Changer le jeton change toute l'application. |
| **Tailwind** | L'outil de mise en forme prévu pour le code. `bg-slate-50`, `indigo-600`… sont ses noms de couleurs. |
| **Hover** | L'aspect d'un élément quand la souris passe dessus. |
| **Sidebar** (barre latérale) | La colonne fixe à gauche, qui contient le menu. |
| **Drawer** (volet) | Un panneau qui glisse depuis le bord de l'écran. Sur téléphone, la barre latérale devient un volet. |
| **SourcePill** | La petite « pilule » cliquable qui cite une source sous une réponse de l'IA. |
| **PinCodeModal** | La fenêtre qui demande le code à 6 chiffres de l'espace personnel. |
| **Contraste** | L'écart de clarté entre un texte et son fond. La norme WCAG demande au moins **4,5 pour 1** pour un texte normal, et **3 pour 1** pour le contour d'un champ. |

## 1. Philosophie et direction artistique

- **Style :** sobre, professionnel, haute lisibilité (inspiration Linear, Notion AI, Claude).
- **Objectif UX :** inspirer confiance par la clarté des sources, et rendre immédiatement visible le cloisonnement entre les savoirs partagés et l'espace personnel protégé.
- **Responsive :** lisible sur téléphone en priorité (*mobile-first*), optimisé pour un écran d'ordinateur (barre latérale rétractable en volet sur téléphone).

## 2. Palette de couleurs (jetons CSS / Tailwind)

- **Surfaces :**
  - Fond global de l'application : `#F8FAFC` (`bg-slate-50`)
  - Cartes, fenêtres, barre latérale : `#FFFFFF` (`bg-white`)
  - Bordures subtiles : `#E2E8F0` (`border-slate-200`)
- **Textes :**
  - Texte principal : `#0F172A` (`text-slate-900`)
  - Texte secondaire et métadonnées : `#475569` (`text-slate-600`)
  - Texte désactivé : `#94A3B8` (`text-slate-400`)
- **Couleurs d'action et d'IA :**
  - Primaire (boutons, navigation active, icônes IA) : `#4F46E5` (`indigo-600`, survol `#4338CA`)
  - Fond accent IA doux : `#EEF2FF` (`indigo-50`)
- **Code couleur de confidentialité (obligatoire, INV-20) :**
  - **Document partagé :** fond `#EFF6FF` (`blue-50`), texte `#1D4ED8` (`blue-700`), bordure `#BFDBFE` (`blue-200`), icône `Globe`.
  - **Document personnel :** fond `#FFFBEB` (`amber-50`), texte `#B45309` (`amber-700`), bordure `#FDE68A` (`amber-200`), icône `Lock`.
- **États système :**
  - Prêt / succès : `#10B981` (`emerald-500`)
  - En préparation : `#F59E0B` (`amber-500`)
  - Erreur / bloqué / aveu d'ignorance : `#EF4444` (`red-500`), ou neutre `#64748B` (`slate-500`) pour l'aveu d'ignorance.

## 3. Typographie

- **Police principale :** `Inter` (ou `Geist Sans`), sans empattement.
- **Échelle :**
  - Titre de page (`H1`) : `24px` (`text-2xl`), `font-semibold`, espacement des lettres `-0.02em`.
  - Titre de section ou de fenêtre (`H2`) : `18px` (`text-lg`), `font-semibold`.
  - Titre de carte (`H3`) : `15px` (`text-[15px]`), `font-medium`.
  - Corps de texte et bulles de chat : `14px` (`text-sm`), `leading-relaxed`.
  - Badges, sources et horodatages : `12px` (`text-xs`), `font-medium`.

## 4. Composants clés

- **Barre latérale (250 px, fixe sur ordinateur) :**
  - Logo NexaMind AI en haut.
  - Liens : Tableau de bord, Bibliothèque, Assistant IA, Administration (visible uniquement si `role === 'admin'`).
  - **Widget « Coffre personnel »** (en bas, au-dessus du profil) : affiche l'état en temps réel (`🔒 Espace perso verrouillé` avec bouton « Ouvrir », ou `🔓 Espace perso ouvert` avec bouton « Verrouiller »).
- **SourcePill (badge de citation sous les réponses de l'IA) :**
  - Pilule cliquable affichant `[🌐 Titre du doc]` ou `[🔒 Personnel · Titre du doc]`. Le clic ouvre le volet latéral de lecture du document.
- **PinCodeModal (fenêtre du code à 6 chiffres) :**
  - 6 champs numériques séparés (`inputMode="numeric"`, passage automatique au champ suivant).
  - Rappel explicite : *« Code unique, non modifiable et non récupérable (INV-24). »*
  - Lien discret *« Code oublié ? »* qui déclenche la procédure d'archivage de 30 jours (INV-9).

## 5. Contrôles d'accessibilité et écarts

### Contrastes mesurés (norme WCAG 2.2 AA)

| Couple de couleurs | Contraste | Verdict |
|---|---|---|
| Texte principal `#0F172A` sur fond `#F8FAFC` | 17,1 : 1 | ✅ |
| Texte secondaire `#475569` sur blanc | 7,6 : 1 | ✅ |
| Blanc sur bouton primaire `#4F46E5` | 6,3 : 1 | ✅ (survol `#4338CA` : 7,9 : 1) |
| Indigo `#4F46E5` sur fond IA `#EEF2FF` | 5,6 : 1 | ✅ |
| Texte « Partagé » `#1D4ED8` sur `#EFF6FF` | 6,2 : 1 | ✅ |
| Texte « Personnel » `#B45309` sur `#FFFBEB` | 4,8 : 1 | ✅ (juste au-dessus de 4,5) |
| Neutre `#64748B` (aveu d'ignorance) sur blanc | 4,8 : 1 | ✅ |
| Vert « Prêt » `#10B981` sur blanc | 2,5 : 1 | ❌ trop pâle pour du texte |
| Orange « En préparation » `#F59E0B` sur blanc | 2,2 : 1 | ❌ trop pâle pour du texte |
| Rouge « Erreur » `#EF4444` sur blanc | 3,8 : 1 | ❌ trop pâle pour du texte |
| Bordure `#E2E8F0` sur blanc | 1,2 : 1 | ✅ pour une carte, ❌ pour le contour d'un champ de saisie (3 : 1 demandé) |
| Texte désactivé `#94A3B8` sur blanc | 2,6 : 1 | ✅ autorisé : la norme ne s'applique pas aux éléments inactifs |

### Écarts et points à trancher

| # | Point | Ce que dit la version B | Ce qu'il faudrait faire (déjà appliqué dans les maquettes B, sauf mention contraire) |
|---|---|---|---|
| DE1 | **Couleurs d'état utilisées pour du texte** | Vert, orange et rouge vifs. | Garder la couleur vive pour la **pastille** (le petit rond), et écrire le mot dans une teinte foncée de la même famille : vert `#047857` (5,5 : 1), orange `#B45309` (5,0 : 1), rouge `#B91C1C` (6,5 : 1). |
| DE2 | **Contour des champs de saisie** | Bordure `#E2E8F0`. | Pour les champs, les menus déroulants et les boutons secondaires : `#64748B` (4,8 : 1). La bordure claire reste pour les cartes. |
| DE3 | **Ambre utilisé deux fois** | Ambre = « Personnel » **et** « En préparation ». | Risque de confusion : un document « En préparation » peut sembler personnel. À trancher. *Non appliqué :* les maquettes gardent le texte de la version B, avec un point orange pour « En préparation » et l'icône cadenas pour « Personnel ». |
| DE4 | **« Code oublié ? »** | Déclenche l'archivage de 30 jours (INV-9). | Depuis le PRD v1.7, l'archivage n'est construit qu'en fin d'E01, si le temps le permet. Avant cela, le lien affiche que le code ne peut pas être récupéré. *Non appliqué :* l'écran « Code oublié » n'est pas décrit dans la version B (écart E8 de EXPERIENCE1.md). |
| DE5 | **Numéro de règle à l'écran** | Le rappel affiche « (INV-24) ». | INV-24 est un repère pour le développeur, pas pour l'utilisateur : retiré du texte affiché. |
| DE6 | **Contour du focus clavier** et **taille des zones cliquables** | Non précisés. | Contour indigo de 2 px autour de l'élément actif au clavier. Zones cliquables de 40 à 44 px de haut (la norme AA demande au moins 24 px ; la version A avait choisi 44 px). |
| DE7 | **Taille du texte courant** | 14 px. | Plus petit que la version A (16 px). Conforme à la norme, mais moins confortable pour une lecture longue (documents, réponses). À trancher. |
| DE8 | **Menu sur téléphone** | Barre latérale rétractable en volet. | Bouton ☰ en haut **à droite**, comme vous l'aviez demandé au départ ; le volet s'ouvre à droite. |
| DE9 | **Composants non décrits** | Boutons, champs, fenêtres, ombres, arrondis, chargement. | Les maquettes B utilisent : arrondis de 8 px (boutons, champs) et 12 px (cartes, fenêtres), ombre très légère sur les cartes, squelettes gris qui clignotent doucement (arrêtés si l'utilisateur a demandé moins d'animations). |
| DE10 | **Police** | Inter ou Geist Sans. | Les maquettes utilisent Inter, comme la version A. |

### Ce que montrent les captures du formateur

Elles vont dans le sens de la version B : barre latérale blanche à gauche avec des liens et des icônes, couleur principale indigo, cartes blanches arrondies. Deux différences avec votre texte : l'historique des conversations y est **à droite** du chat (EXPERIENCE1.md le place à gauche, et les maquettes B suivent votre texte) ; un compteur « Usage du jour » limite le nombre de questions, ce que le PRD ne prévoit pas.
