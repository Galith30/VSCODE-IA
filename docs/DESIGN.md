---
name: NexaMind AI
description: "Identité visuelle de NexaMind AI, la plateforme interne de connaissances de NexaWorks avec assistant IA. Application web responsive (Next.js + Tailwind CSS), conforme WCAG 2.2 niveau AA."
status: final
updated: 2026-12-21
sources:
  - ../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md
  - "Atelier UX avec le porteur de projet, 2026-12-21"
colors:
  # Marque
  primary: '#1E3A5F'          # bleu nuit : boutons principaux
  primary-hover: '#14213D'
  on-primary: '#FFFFFF'
  topbar: '#14213D'           # bleu nuit profond : barre de menu
  on-topbar: '#FFFFFF'
  on-topbar-muted: '#C9D3E3'
  accent: '#2EC4B6'           # turquoise vif : repère actif, décor (jamais du texte sur fond clair)
  on-accent: '#14213D'
  accent-strong: '#0E7471'    # turquoise foncé : liens, texte d'accent, anneau de focus
  accent-soft: '#E3F4F2'      # fond des sources citées et des aides
  # Surfaces et texte
  background: '#F7F6F2'       # blanc cassé : fond de page
  surface: '#FFFFFF'          # cartes, champs, fenêtres
  surface-sunken: '#EEEBE3'   # zones en retrait, squelettes de chargement
  text: '#1A2233'
  text-muted: '#545C6B'
  border: '#E2E0D8'           # séparateurs décoratifs
  border-strong: '#848A96'    # contour des champs et des boutons secondaires
  focus: '#0E7471'
  focus-on-dark: '#2EC4B6'
  # Sens
  personal: '#5B3E96'         # violet : tout ce qui vient de l'espace personnel
  personal-soft: '#EFE9F8'
  success: '#1D6B40'
  success-soft: '#E4F3E9'
  warning: '#8A4B00'
  warning-soft: '#FFF2DB'
  danger: '#B42318'
  danger-soft: '#FDECEA'
  on-danger: '#FFFFFF'
typography:
  display:
    fontFamily: 'Inter'
    fontSize: 28px
    fontWeight: '700'
    lineHeight: '1.25'
    letterSpacing: -0.01em
  h1:
    fontFamily: 'Inter'
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.3'
  h2:
    fontFamily: 'Inter'
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.35'
  h3:
    fontFamily: 'Inter'
    fontSize: 17px
    fontWeight: '600'
    lineHeight: '1.4'
  body:
    fontFamily: 'Inter'
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.55'
  body-strong:
    fontFamily: 'Inter'
    fontSize: 16px
    fontWeight: '600'
    lineHeight: '1.55'
  small:
    fontFamily: 'Inter'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.45'
  label:
    fontFamily: 'Inter'
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.4'
  code-digit:
    fontFamily: 'Inter'
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1'
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 24px
  '8': 32px
  '10': 40px
  '12': 48px
  '16': 64px
  topbar-height: 64px
  content-max: 1200px
  reading-max: 760px
  touch-target: 44px
components:
  topbar:
    background: '{colors.topbar}'
    foreground: '{colors.on-topbar}'
    height: '{spacing.topbar-height}'
  nav-link:
    foreground: '{colors.on-topbar-muted}'
    radius: '{rounded.sm}'
  nav-link-active:
    foreground: '{colors.on-topbar}'
    indicator: '{colors.accent}'
  button-primary:
    background: '{colors.primary}'
    foreground: '{colors.on-primary}'
    hover: '{colors.primary-hover}'
    radius: '{rounded.md}'
    height: '{spacing.touch-target}'
  button-secondary:
    background: '{colors.surface}'
    foreground: '{colors.text}'
    border: '{colors.border-strong}'
    radius: '{rounded.md}'
    height: '{spacing.touch-target}'
  button-ghost:
    background: 'transparent'
    foreground: '{colors.accent-strong}'
    radius: '{rounded.md}'
  button-danger:
    background: '{colors.danger}'
    foreground: '{colors.on-danger}'
    radius: '{rounded.md}'
    height: '{spacing.touch-target}'
  input:
    background: '{colors.surface}'
    foreground: '{colors.text}'
    border: '{colors.border-strong}'
    radius: '{rounded.md}'
    height: '{spacing.touch-target}'
  card:
    background: '{colors.surface}'
    border: '{colors.border}'
    radius: '{rounded.lg}'
    padding: '{spacing.5}'
  badge-category:
    background: '{colors.accent-soft}'
    foreground: '{colors.accent-strong}'
    radius: '{rounded.full}'
  badge-personal:
    background: '{colors.personal-soft}'
    foreground: '{colors.personal}'
    radius: '{rounded.full}'
  status-ready:
    background: '{colors.success-soft}'
    foreground: '{colors.success}'
  status-processing:
    background: '{colors.warning-soft}'
    foreground: '{colors.warning}'
  status-error:
    background: '{colors.danger-soft}'
    foreground: '{colors.danger}'
  chat-bubble-user:
    background: '{colors.primary}'
    foreground: '{colors.on-primary}'
    radius: '{rounded.xl}'
  chat-bubble-assistant:
    background: '{colors.surface}'
    foreground: '{colors.text}'
    border: '{colors.border}'
    radius: '{rounded.xl}'
  source-chip:
    background: '{colors.accent-soft}'
    foreground: '{colors.text}'
    radius: '{rounded.md}'
  source-chip-personal:
    background: '{colors.personal-soft}'
    foreground: '{colors.personal}'
    radius: '{rounded.md}'
  code-input-cell:
    background: '{colors.surface}'
    border: '{colors.border-strong}'
    radius: '{rounded.md}'
    typography: '{typography.code-digit}'
  lock-indicator-locked:
    background: 'transparent'
    foreground: '{colors.on-topbar-muted}'
    radius: '{rounded.full}'
  lock-indicator-open:
    background: '{colors.personal-soft}'
    foreground: '{colors.personal}'
    radius: '{rounded.full}'
  alert-info:
    background: '{colors.accent-soft}'
    foreground: '{colors.text}'
    radius: '{rounded.md}'
  alert-error:
    background: '{colors.danger-soft}'
    foreground: '{colors.danger}'
    radius: '{rounded.md}'
  skeleton:
    background: '{colors.surface-sunken}'
    radius: '{rounded.sm}'
  modal:
    background: '{colors.surface}'
    radius: '{rounded.xl}'
    padding: '{spacing.6}'
---

# NexaMind AI — Identité visuelle (DESIGN.md)

> **Qui lit ce document :** le porteur du projet, le jury et les assistants IA qui coderont les écrans.
> **Ce qu'il fixe :** l'apparence de l'application (couleurs, police, tailles, formes, composants). Le comportement des écrans est décrit dans [EXPERIENCE.md](EXPERIENCE.md). **En cas de désaccord entre ce document et une maquette, ce document gagne.**

**Mots utiles**

| Terme | Explication simple |
|---|---|
| **Jeton (token)** | Une valeur de design nommée, par exemple `primary` = `#1E3A5F`. On écrit le nom, jamais la valeur, pour pouvoir tout changer en un seul endroit. Ils sont listés en haut de ce fichier, entre les lignes `---`. |
| **Code couleur (hex)** | La façon d'écrire une couleur pour un ordinateur : `#1E3A5F` est le bleu nuit. |
| **Composant** | Un élément d'interface réutilisé partout : bouton, champ, carte, badge… |
| **Contraste** | L'écart de clarté entre un texte et son fond. Trop faible, le texte devient illisible pour beaucoup de gens. |
| **WCAG 2.2 AA** | La norme internationale d'accessibilité du web, niveau de référence. La loi française (RGAA) s'appuie dessus. Choisie par le porteur de projet le 2026-12-21. |
| **Responsive** | L'écran s'adapte tout seul à la taille de l'appareil : ordinateur, tablette, téléphone. |

**Comment lire `{colors.primary}`** : c'est un renvoi vers le jeton `primary` de la famille `colors`, défini en haut du fichier.

## Brand & Style

**Ambiance : sérieuse et rassurante** (choix A, validé le 2026-12-21). NexaMind AI est l'outil où l'on vient chercher une réponse fiable, et où l'on range des dossiers clients confidentiels. L'apparence doit donc dire « c'est rangé, c'est fiable, c'est protégé » :

- un **bleu nuit** profond pour la structure (barre de menu, boutons principaux) : confiance, sérieux ;
- un **turquoise** discret pour signaler ce qui est actif et ce qui vient de l'IA (sources citées) : clarté, modernité, sans les dégradés violets habituels des outils d'IA ;
- un **violet** réservé à l'espace personnel : on reconnaît d'un coup d'œil ce qui est privé ;
- un fond **blanc cassé**, plus doux pour les yeux qu'un blanc pur, et des cartes blanches posées dessus.

L'interface reste sobre : beaucoup d'espace, peu d'effets, aucune animation décorative. Le contenu (les documents et les réponses) est la vedette.

**Logo** [Décision] : pas de logo dessiné dans le MVP. Le nom « NexaMind AI » en gras, précédé d'un petit symbole (un nœud turquoise dans un carré arrondi), suffit.

**Base technique** [Décision] : les jetons se traduisent en variables CSS dans la configuration de Tailwind CSS (déjà installé dans le projet). Le choix d'une bibliothèque de composants prêts à l'emploi (par exemple shadcn/ui) revient au document d'architecture ; si elle est retenue, ce fichier ne décrit que ce qui change par rapport à elle.

## Colors

Tous les contrastes ci-dessous ont été **calculés** le 2026-12-21 selon la formule WCAG (texte : 4,5 pour 1 minimum ; contours et icônes : 3 pour 1 minimum).

| Jeton | Couleur | Où on l'utilise | Où on ne l'utilise pas | Contraste vérifié |
|---|---|---|---|---|
| `primary` `#1E3A5F` | Bleu nuit | Boutons principaux, bulles des questions de l'utilisateur | Grands fonds de page | Texte blanc : 11,5 |
| `topbar` `#14213D` | Bleu nuit profond | Barre de menu en haut | Ailleurs | Texte blanc : 16,0 ; liens inactifs `on-topbar-muted` : 10,6 |
| `accent` `#2EC4B6` | Turquoise vif | Trait sous le lien actif, petit symbole du logo, anneau de focus sur fond sombre | **Jamais pour du texte sur fond clair** (contraste insuffisant) | Sur `topbar` : 7,4 |
| `accent-strong` `#0E7471` | Turquoise foncé | Liens, texte d'accent, badges de catégorie, anneau de focus sur fond clair | Boutons principaux | Sur blanc : 5,6 ; sur `accent-soft` : 4,9 |
| `accent-soft` `#E3F4F2` | Turquoise très pâle | Fond des sources citées, encadrés d'aide | Fond de page | Texte `text` : 14,0 |
| `background` `#F7F6F2` | Blanc cassé | Fond de toutes les pages | — | Texte `text` : 14,7 |
| `surface` `#FFFFFF` | Blanc | Cartes, champs, fenêtres, bulles de l'assistant | — | — |
| `surface-sunken` `#EEEBE3` | Beige clair | Zones en retrait, squelettes de chargement | — | Texte `text-muted` : 5,7 |
| `text` `#1A2233` | Presque noir | Texte courant et titres | — | — |
| `text-muted` `#545C6B` | Gris ardoise | Dates, auteurs, aides sous les champs | Texte important | Sur fond : 6,2 |
| `border` `#E2E0D8` | Gris clair | Séparateurs et bords de cartes (décor) | Contour des champs | — |
| `border-strong` `#848A96` | Gris moyen | Contour des champs, boutons secondaires, cases du code | — | Sur blanc : 3,5 |
| `personal` `#5B3E96` / `personal-soft` `#EFE9F8` | Violet | Tout ce qui vient de l'espace personnel : badge « 🔒 Personnel », onglet, indicateur d'espace ouvert | Toute autre signification | 6,9 |
| `success` / `success-soft` | Vert | Statut « Prêt », confirmations | — | 5,7 |
| `warning` / `warning-soft` | Ambre | Statut « En préparation », avertissement avant verrouillage | — | 6,2 |
| `danger` / `danger-soft` | Rouge | Erreurs, statut « Erreur », bouton « Supprimer » | Décoration | 5,8 ; texte blanc sur `danger` : 6,6 |

**Règle d'or :** une couleur ne porte **jamais seule** une information (règle WCAG). Le privé a toujours l'icône 🔒 **et** le mot « Personnel » ; une erreur a toujours une icône **et** un message écrit.

**Mode sombre :** aucun dans le MVP (prévu en V2 par le PRD).

## Typography

**Une seule police : Inter.** C'est une police gratuite (Google Fonts), dessinée pour les écrans, très lisible même en petite taille et sur téléphone. Elle est chargée par Next.js directement avec l'application (aucun appel à un site extérieur pendant l'utilisation). Police de secours : `system-ui, sans-serif`.

| Rôle | Taille | Graisse | Utilisation |
|---|---|---|---|
| `display` | 28 px (24 px sur téléphone) | Gras | Accueil du tableau de bord (« Bonjour Léa ») |
| `h1` | 24 px (22 px sur téléphone) | Gras | Titre de page |
| `h2` | 20 px | Demi-gras | Titre de section, titre de fenêtre |
| `h3` | 17 px | Demi-gras | Titre de carte, titre de document dans une liste |
| `body` | **16 px** | Normal | Tout le texte courant, les réponses de l'assistant, les champs |
| `body-strong` | 16 px | Demi-gras | Mise en avant dans le texte, libellés de boutons |
| `small` | 14 px | Normal | Dates, auteurs, aides, compteurs |
| `label` | 14 px | Demi-gras | Libellés au-dessus des champs, badges |
| `code-digit` | 24 px | Demi-gras, chiffres à largeur fixe | Les 6 cases du code personnel |

Règles :
- **Jamais moins de 14 px**, et le texte qu'on lit longtemps est toujours en 16 px.
- Lignes de lecture limitées à `{spacing.reading-max}` (760 px) : au-delà, l'œil se perd.
- Tailles en `rem` dans le code, pour suivre le réglage de taille du navigateur (zoom jusqu'à 200 % sans perte, règle WCAG).
- Pas de texte tout en majuscules, pas d'italique long, pas de texte souligné qui ne soit pas un lien.

## Layout & Spacing

**Grille de 4 px.** Tous les espacements sont des multiples de 4 : 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px (`{spacing.1}` à `{spacing.16}`).

| Taille d'écran | Nom | Mise en page |
|---|---|---|
| ≥ 1024 px | Ordinateur | Menu horizontal en haut ; contenu centré, largeur max. `{spacing.content-max}` (1200 px) ; marges 32 px |
| 768 à 1023 px | Tablette | Menu replié derrière le bouton ☰ à droite ; marges 24 px |
| < 768 px | Téléphone | Menu replié derrière le bouton ☰ à droite ; une seule colonne ; marges 16 px |
| 320 px | Plus petit téléphone | Tout reste lisible sans défilement horizontal (règle WCAG « redistribution ») |

- Barre de menu : hauteur `{spacing.topbar-height}` (64 px), fixe en haut de l'écran.
- Espace entre deux cartes : 16 px ; entre deux sections : 32 px (24 px sur téléphone).
- **Zone de clic minimale : 44 × 44 px** (`{spacing.touch-target}`) pour tout ce qui se touche ou se clique. La norme demande 24 px ; on prend 44 px, plus confortable au doigt.

## Elevation & Depth

Le relief reste discret : on distingue les niveaux surtout par le fond (blanc cassé → carte blanche).

| Niveau | Ombre | Utilisation |
|---|---|---|
| 0 — à plat | aucune, bord `{colors.border}` | Cartes, listes |
| 1 — posé | `0 1px 2px rgba(20,33,61,.06), 0 2px 8px rgba(20,33,61,.06)` | Carte survolée, zone de saisie de l'assistant |
| 2 — flottant | `0 8px 24px rgba(20,33,61,.14)` | Menu déroulant, panneau du menu ☰ |
| 3 — fenêtre | `0 16px 48px rgba(20,33,61,.22)` + voile `rgba(20,33,61,.45)` derrière | Fenêtres de confirmation, avertissement de verrouillage |

## Shapes

Des coins arrondis mais pas ronds : l'outil reste « professionnel ».

- `{rounded.sm}` 6 px : liens du menu, squelettes de chargement.
- `{rounded.md}` 8 px : boutons, champs, cases du code, sources citées.
- `{rounded.lg}` 12 px : cartes.
- `{rounded.xl}` 16 px : bulles de conversation, fenêtres.
- `{rounded.full}` : badges (catégorie, statut, Personnel), avatar, indicateur d'espace personnel.

## Components

Chaque composant a ses états visibles : **normal, survol, focus clavier, désactivé**, et, s'il y a lieu, **chargement** et **erreur**. Le comportement (quand il apparaît, ce qu'il fait) est dans [EXPERIENCE.md](EXPERIENCE.md#composants--comportements).

**Focus clavier (pour tous les composants) :** anneau de 2 px `{colors.focus}` décalé de 2 px de l'élément (`{colors.focus-on-dark}` dans la barre de menu). Il n'est jamais supprimé.

**Barre de menu (`topbar`)** — fond `{colors.topbar}`, hauteur 64 px.
- Ordinateur : logo à gauche ; liens au centre-gauche (Tableau de bord, Assistant, Bibliothèque, Administration pour l'administrateur seulement) ; à droite, l'**indicateur d'espace personnel** puis l'avatar (menu : nom, rôle, « Se déconnecter »).
- Lien actif (`nav-link-active`) : texte blanc + trait turquoise de 3 px dessous ; lien inactif : `{colors.on-topbar-muted}`, devient blanc au survol.
- Tablette et téléphone : logo à gauche ; à droite, l'indicateur d'espace (icône seule) et le bouton **☰** (44 × 44 px). Le bouton ouvre un panneau qui descend sous la barre, sur toute la largeur, niveau d'ombre 2 : les liens en liste (hauteur 48 px chacun), l'état de l'espace personnel, puis « Se déconnecter ». Le ☰ devient ✕ quand le panneau est ouvert.

**Boutons**
| Variante | Apparence | Usage |
|---|---|---|
| `button-primary` | Fond bleu nuit, texte blanc ; survol `{colors.primary-hover}` | **Une seule** action principale par zone : « Envoyer », « Ajouter le document », « Ouvrir mon espace » |
| `button-secondary` | Fond blanc, contour `{colors.border-strong}`, texte `{colors.text}` | Actions secondaires : « Annuler », « Filtrer » |
| `button-ghost` | Sans fond, texte turquoise foncé ; survol fond `{colors.accent-soft}` | Actions légères : « Voir tout », « Code oublié ? » |
| `button-danger` | Fond rouge, texte blanc | Uniquement dans la fenêtre de confirmation d'une suppression |

Hauteur 44 px, texte `body-strong`, marge intérieure 16 px à gauche et à droite. Une icône peut précéder le texte. **Désactivé** : opacité 50 %, curseur interdit, et la raison est écrite à côté. **Chargement** : une petite roue remplace l'icône, le texte devient « Envoi… », le bouton ne peut plus être cliqué deux fois.

**Champs de saisie (`input`)** — fond blanc, contour `{colors.border-strong}`, hauteur 44 px, coins 8 px. Libellé `label` toujours visible **au-dessus** (jamais seulement un texte gris dans le champ). Aide en `small` `{colors.text-muted}` en dessous. **Erreur** : contour `{colors.danger}` de 2 px, icône ⚠ et message rouge sous le champ.

**Cases du code personnel (`code-input-cell`)** — 6 cases de 48 × 56 px (44 × 52 px sur téléphone), espacées de 8 px, chiffres `code-digit` centrés. Case active : contour `{colors.focus}` de 2 px. Erreur : les 6 contours passent en rouge. Les chiffres sont masqués (●) par défaut, avec un bouton « Afficher ».

**Carte (`card`)** — fond blanc, bord `{colors.border}`, coins 12 px, marge intérieure 20 px (16 px sur téléphone). Survol (si cliquable) : niveau d'ombre 1.

**Ligne de document** — dans la Bibliothèque : icône du format (PDF, TXT, MD, texte collé) ; titre `h3` (c'est le lien) ; badges catégorie et, s'il y a lieu, « 🔒 Personnel » ; mots-clés en `small` ; auteur et date en `small` `{colors.text-muted}` ; statut ; menu « ⋯ » (Modifier, Supprimer) **affiché uniquement si l'utilisateur a le droit**.

**Badges**
- Catégorie (`badge-category`) : fond turquoise pâle, texte turquoise foncé, `label`.
- Personnel (`badge-personal`) : « 🔒 Personnel », fond violet pâle, texte violet.
- Statut : « ✓ Prêt » (`status-ready`), « ⏳ En préparation » (`status-processing`), « ⚠ Erreur » (`status-error`). Toujours icône + mot.

**Bulles de conversation**
- Question de l'utilisateur (`chat-bubble-user`) : à droite, fond bleu nuit, texte blanc, largeur max. 75 %.
- Réponse de l'assistant (`chat-bubble-assistant`) : à gauche, fond blanc, bord clair, largeur max. 100 % de la colonne de lecture, précédée du petit symbole NexaMind. Le texte peut contenir listes et gras.
- Sous chaque réponse : la rangée **« Sources »**, puis éventuellement « À lire aussi ».

**Source citée (`source-chip`)** — petite carte cliquable : icône du format, titre du document, catégorie en `small`. Fond turquoise pâle. Version personnelle (`source-chip-personal`) : fond violet pâle et badge « 🔒 Personnel ».

**Indicateur d'espace personnel** — dans la barre de menu, toujours visible.
- Verrouillé (`lock-indicator-locked`) : « 🔒 Espace verrouillé », texte gris clair, contour fin.
- Ouvert (`lock-indicator-open`) : « 🔓 Espace ouvert », fond violet pâle, texte violet.
- Sur téléphone : l'icône seule, avec son nom lu par les lecteurs d'écran.

**Encadrés d'information (`alert-*`)** — bande avec icône à gauche, titre en gras, texte, action éventuelle. Info : fond turquoise pâle ; succès : vert pâle ; avertissement : ambre pâle ; erreur : rouge pâle.

**Message flottant (toast)** — en bas au centre (en bas, pleine largeur sur téléphone), fond `{colors.topbar}`, texte blanc, coins 8 px, ombre niveau 2. Disparaît après 6 secondes, sauf s'il contient un bouton (il reste alors jusqu'à fermeture).

**Squelette de chargement (`skeleton`)** — blocs `{colors.surface-sunken}` qui ont la forme du contenu attendu, avec un léger scintillement (supprimé si l'utilisateur a demandé de réduire les animations).

**Fenêtre (`modal`)** — fond blanc, coins 16 px, marge 24 px, largeur max. 480 px (plein écran en bas sur téléphone), voile sombre derrière. Titre `h2`, texte, puis les boutons alignés à droite (empilés sur téléphone, action principale en premier).

**État vide** — une illustration simple au trait (icône 48 px turquoise foncé), un titre `h3`, une phrase d'explication, **une seule** action principale.

**Avatar** — cercle de 36 px, initiales blanches sur `{colors.primary}`.

## Do's and Don'ts

| À faire | À ne pas faire |
|---|---|
| Écrire les noms des jetons (`{colors.primary}`), jamais les codes couleur directement dans les écrans | Inventer une nouvelle couleur pour un cas particulier |
| Réserver le violet à l'espace personnel | Utiliser le violet pour décorer ou pour autre chose |
| Toujours doubler la couleur par une icône et un mot (🔒 Personnel, ⚠ Erreur) | Faire comprendre un état par la couleur seule |
| Une seule action principale (bouton bleu nuit) par zone | Deux boutons bleu nuit côte à côte |
| Texte courant en 16 px, jamais moins de 14 px | Réduire la taille du texte pour « faire tenir » |
| Garder l'anneau de focus visible | Supprimer le contour au clic (`outline: none` sans remplacement) |
| Zones cliquables d'au moins 44 × 44 px | Petites icônes cliquables de 16 px sans zone autour |
| Turquoise vif seulement sur fond sombre ou en décor | Texte turquoise vif sur fond blanc (illisible) |
| Afficher les boutons Modifier et Supprimer uniquement à ceux qui ont le droit | Afficher un bouton grisé « réservé à l'administrateur » |
