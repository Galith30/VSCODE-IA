---
name: NexaMind AI
description: "Identité visuelle de NexaMind AI, la plateforme interne de connaissances de NexaWorks avec assistant IA. Application web responsive (Next.js + Tailwind CSS), barre latérale à gauche, style blanc et indigo, conforme WCAG 2.2 niveau AA."
status: final
updated: 2026-12-22
sources:
  - ../_bmad-output/initiative-nexamind-ai/prd-nexamind-ai/prd-nexamind-ai.md
  - "Atelier UX avec le porteur de projet, 2026-12-21"
  - "Version B (DESIGN1.md, conservée dans l'historique Git) et captures des maquettes du formateur, 2026-12-21"
  - "Fusion des versions A et B, validée par le porteur de projet le 2026-12-21"
colors:
  # Action et IA
  primary: '#4F46E5'          # indigo : boutons principaux, lien actif, symbole de l'IA
  primary-hover: '#4338CA'
  on-primary: '#FFFFFF'
  ai-soft: '#EEF2FF'          # fond doux de l'IA : résumé, lien actif, suggestions
  ai-border: '#C7D2FE'
  highlight: '#E0E7FF'        # passage cité surligné dans un document (signature S1)
  # Surfaces et texte
  background: '#F8FAFC'       # fond de page
  surface: '#FFFFFF'          # barre latérale, cartes, champs, fenêtres
  surface-sunken: '#F1F5F9'   # zones en retrait, fond de l'aveu d'ignorance
  skeleton: '#E2E8F0'         # squelettes de chargement
  text: '#0F172A'
  text-muted: '#475569'
  text-disabled: '#94A3B8'
  border: '#E2E8F0'           # bords des cartes et séparateurs (décor)
  border-strong: '#64748B'    # contour des champs, des boutons secondaires, des cases du code
  focus: '#4F46E5'
  # Confidentialité (INV-20)
  shared: '#1D4ED8'           # bleu : document partagé (icône globe)
  shared-soft: '#EFF6FF'
  shared-border: '#BFDBFE'
  personal: '#B45309'         # ambre : réservé à l'espace personnel (icône cadenas)
  personal-soft: '#FFFBEB'
  personal-border: '#FDE68A'
  personal-ring: '#D97706'    # anneau de la minuterie du coffre (signature S3)
  # États
  success: '#047857'          # texte « Prêt »
  success-dot: '#10B981'      # pastille « Prêt »
  success-soft: '#ECFDF5'
  success-border: '#A7F3D0'
  processing: '#475569'       # texte « En préparation » (gris-bleu neutre)
  processing-dot: '#64748B'
  danger: '#B91C1C'           # texte et bouton d'erreur
  danger-dot: '#EF4444'       # pastille « Erreur »
  danger-soft: '#FEF2F2'
  danger-border: '#FECACA'
  on-danger: '#FFFFFF'
  neutral: '#64748B'          # icône de l'aveu d'ignorance
  toast: '#1E1B4B'            # message flottant (indigo très foncé)
typography:
  h1:
    fontFamily: 'Inter'
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.02em
  h2:
    fontFamily: 'Inter'
    fontSize: 18px
    fontWeight: '600'
    lineHeight: '1.4'
  h3:
    fontFamily: 'Inter'
    fontSize: 15px
    fontWeight: '500'
    lineHeight: '1.4'
  body:
    fontFamily: 'Inter'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.6'
  reading:
    fontFamily: 'Inter'
    fontSize: 15px
    fontWeight: '400'
    lineHeight: '1.65'
  label:
    fontFamily: 'Inter'
    fontSize: 13px
    fontWeight: '500'
    lineHeight: '1.4'
  small:
    fontFamily: 'Inter'
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.4'
  code-digit:
    fontFamily: 'Inter'
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1'
rounded:
  sm: 6px
  md: 8px
  lg: 12px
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
  sidebar-width: 250px
  history-width: 280px
  content-max: 1100px
  reading-max: 760px
  control-height: 40px
  touch-target: 44px
components:
  sidebar:
    background: '{colors.surface}'
    border: '{colors.border}'
    width: '{spacing.sidebar-width}'
  nav-link:
    foreground: '{colors.text-muted}'
    radius: '{rounded.md}'
    height: '{spacing.control-height}'
  nav-link-active:
    background: '{colors.ai-soft}'
    foreground: '{colors.primary}'
  vault-widget-locked:
    background: '{colors.personal-soft}'
    border: '{colors.personal-border}'
    foreground: '{colors.personal}'
    radius: '{rounded.lg}'
  vault-widget-open:
    background: '{colors.success-soft}'
    border: '{colors.success-border}'
    foreground: '{colors.success}'
    ring: '{colors.personal-ring}'
    radius: '{rounded.lg}'
  button-primary:
    background: '{colors.primary}'
    foreground: '{colors.on-primary}'
    hover: '{colors.primary-hover}'
    radius: '{rounded.md}'
    height: '{spacing.control-height}'
  button-secondary:
    background: '{colors.surface}'
    foreground: '{colors.text}'
    border: '{colors.border-strong}'
    radius: '{rounded.md}'
    height: '{spacing.control-height}'
  button-ghost:
    background: 'transparent'
    foreground: '{colors.primary}'
    hover: '{colors.ai-soft}'
    radius: '{rounded.md}'
  button-danger:
    background: '{colors.danger}'
    foreground: '{colors.on-danger}'
    radius: '{rounded.md}'
    height: '{spacing.control-height}'
  input:
    background: '{colors.surface}'
    foreground: '{colors.text}'
    border: '{colors.border-strong}'
    radius: '{rounded.md}'
    height: '{spacing.control-height}'
  card:
    background: '{colors.surface}'
    border: '{colors.border}'
    radius: '{rounded.lg}'
    padding: '{spacing.4}'
  badge-shared:
    background: '{colors.shared-soft}'
    foreground: '{colors.shared}'
    border: '{colors.shared-border}'
    radius: '{rounded.full}'
  badge-personal:
    background: '{colors.personal-soft}'
    foreground: '{colors.personal}'
    border: '{colors.personal-border}'
    radius: '{rounded.full}'
  badge-category:
    background: '{colors.surface}'
    foreground: '{colors.text-muted}'
    border: '{colors.border}'
    radius: '{rounded.full}'
  badge-role:
    background: '{colors.ai-soft}'
    foreground: '{colors.primary}'
    border: '{colors.ai-border}'
    radius: '{rounded.full}'
  badge-new:
    background: '{colors.ai-soft}'
    foreground: '{colors.primary-hover}'
    radius: '{rounded.full}'
  status-ready:
    dot: '{colors.success-dot}'
    foreground: '{colors.success}'
  status-processing:
    dot: '{colors.processing-dot}'
    foreground: '{colors.processing}'
  status-error:
    dot: '{colors.danger-dot}'
    foreground: '{colors.danger}'
  chat-bubble-user:
    background: '{colors.primary}'
    foreground: '{colors.on-primary}'
    radius: '{rounded.lg}'
  chat-bubble-assistant:
    background: '{colors.surface}'
    foreground: '{colors.text}'
    border: '{colors.border}'
    radius: '{rounded.lg}'
    typography: '{typography.reading}'
  scope-banner-shared:
    background: '{colors.shared-soft}'
    foreground: '{colors.shared}'
  scope-banner-personal:
    background: '{colors.personal-soft}'
    foreground: '{colors.personal}'
  source-pill:
    background: '{colors.shared-soft}'
    foreground: '{colors.shared}'
    border: '{colors.shared-border}'
    radius: '{rounded.full}'
  source-pill-personal:
    background: '{colors.personal-soft}'
    foreground: '{colors.personal}'
    border: '{colors.personal-border}'
    radius: '{rounded.full}'
  proof-line:
    foreground: '{colors.text-muted}'
    typography: '{typography.small}'
  ignorance-box:
    background: '{colors.surface-sunken}'
    foreground: '{colors.text-muted}'
    icon: '{colors.neutral}'
    radius: '{rounded.lg}'
  drawer:
    background: '{colors.surface}'
    width: 480px
  passage-highlight:
    background: '{colors.highlight}'
    bar: '{colors.primary}'
  summary-box:
    background: '{colors.ai-soft}'
    border: '{colors.ai-border}'
    radius: '{rounded.lg}'
  code-input-cell:
    background: '{colors.surface}'
    border: '{colors.border-strong}'
    radius: '{rounded.md}'
    typography: '{typography.code-digit}'
  alert-error:
    background: '{colors.danger-soft}'
    foreground: '{colors.danger}'
    border: '{colors.danger-border}'
    radius: '{rounded.md}'
  skeleton:
    background: '{colors.skeleton}'
    radius: '{rounded.sm}'
  modal:
    background: '{colors.surface}'
    radius: '{rounded.lg}'
    padding: '{spacing.6}'
  toast:
    background: '{colors.toast}'
    foreground: '{colors.on-primary}'
    radius: '{rounded.md}'
  command-palette:
    background: '{colors.surface}'
    radius: '{rounded.lg}'
    width: 560px
---

# NexaMind AI — Identité visuelle (DESIGN.md)

> **Qui lit ce document :** le porteur du projet, le jury et les assistants IA qui coderont les écrans.
> **Ce qu'il fixe :** l'apparence de l'application (couleurs, police, tailles, formes, composants). Le comportement des écrans est décrit dans [EXPERIENCE.md](EXPERIENCE.md). **En cas de désaccord entre ce document et une maquette, ce document gagne.**
> **Version :** fusion du 2026-12-21. L'apparence et la barre latérale viennent de la version B, le contenu complet et les règles d'accessibilité de la version A. Les deux versions d'origine restent dans l'historique Git.

**Mots utiles**

| Terme | Explication simple |
|---|---|
| **Jeton (token)** | Une valeur de design nommée, par exemple `primary` = `#4F46E5`. On écrit le nom, jamais la valeur, pour pouvoir tout changer en un seul endroit. Ils sont listés en haut de ce fichier, entre les lignes `---`. |
| **Code couleur (hex)** | La façon d'écrire une couleur pour un ordinateur : `#4F46E5` est l'indigo. |
| **Composant** | Un élément d'interface réutilisé partout : bouton, champ, carte, badge… |
| **Barre latérale** | La colonne fixe à gauche de l'écran, qui contient le menu. Sur téléphone, elle se range dans un volet. |
| **Volet (drawer)** | Un panneau qui glisse depuis le bord de l'écran, par-dessus la page, et se ferme sans la quitter. |
| **Contraste** | L'écart de clarté entre un texte et son fond. Trop faible, le texte devient illisible pour beaucoup de gens. |
| **WCAG 2.2 AA** | La norme internationale d'accessibilité du web, niveau de référence. La loi française (RGAA) s'appuie dessus. Choisie par le porteur de projet le 2026-12-21. |
| **Responsive** | L'écran s'adapte tout seul à la taille de l'appareil : ordinateur, tablette, téléphone. |

**Comment lire `{colors.primary}`** : c'est un renvoi vers le jeton `primary` de la famille `colors`, défini en haut du fichier.

## Brand & Style

**Ambiance : claire, nette et digne de confiance** (fusion validée le 2026-12-21). NexaMind AI est l'outil où l'on vient chercher une réponse fiable, et où l'on range des dossiers clients confidentiels. Inspiration : Linear, Notion AI, Claude. L'apparence doit dire « c'est clair, c'est sourcé, c'est protégé » :

- un **indigo** pour l'action et l'IA (boutons, lien actif, symbole de l'assistant) ;
- des **surfaces blanches** sur un fond gris très clair, une barre latérale blanche à gauche ;
- un **code couleur de confidentialité**, toujours doublé d'une icône et d'un mot : **bleu + globe** pour ce qui est partagé, **ambre + cadenas** pour ce qui est personnel. L'ambre est **réservé** à l'espace personnel ;
- beaucoup d'espace, peu d'effets. Le contenu (les documents et les réponses) est la vedette.

**Ce qui distingue NexaMind AI** : pas de dégradé violet « magique » comme beaucoup d'outils d'IA. La confiance vient de la **preuve** : chaque réponse montre d'où elle vient, et le passage exact est surligné quand on ouvre la source. Les 7 [touches signature](#touches-signature) rendent cette idée visible.

**Logo** [Décision] : pas de logo dessiné dans le MVP. Le nom « NexaMind AI » en demi-gras, précédé du **symbole constellation** : 4 points blancs reliés, dans un carré arrondi indigo. Les points représentent les documents que l'IA relie entre eux.

**Base technique** [Décision] : les jetons se traduisent en variables CSS dans la configuration de Tailwind CSS (déjà installé dans le projet). Les noms Tailwind correspondants (`indigo-600`, `slate-50`…) sont donnés dans la version B (historique Git). Aucune bibliothèque de composants prêts à l'emploi : ils sont faits avec Tailwind CSS [Décision du 2026-12-22, [ARCHITECTURE.md](ARCHITECTURE.md#outils-choisis)].

## Colors

Tous les contrastes ci-dessous ont été **calculés** le 2026-12-21 selon la formule WCAG (texte : 4,5 pour 1 minimum ; contours, pastilles et icônes : 3 pour 1 minimum).

| Jeton | Couleur | Où on l'utilise | Où on ne l'utilise pas | Contraste vérifié |
|---|---|---|---|---|
| `primary` `#4F46E5` | Indigo | Boutons principaux, lien actif, liens, symbole de l'IA, anneau de focus, bulles des questions | Grands fonds de page | Sur blanc : 6,3 ; texte blanc dessus : 6,3 |
| `primary-hover` `#4338CA` | Indigo foncé | Survol des boutons principaux, texte du badge « Nouveau » | — | Texte blanc : 7,9 ; sur `ai-soft` : 7,1 |
| `ai-soft` `#EEF2FF` / `ai-border` `#C7D2FE` | Indigo très pâle | Lien actif, résumé IA, suggestions de questions, badge de rôle | Fond de page | Texte `primary` : 5,6 |
| `highlight` `#E0E7FF` | Indigo pâle | Passage cité surligné dans un document | Décoration | Texte `text` : 14,5 |
| `background` `#F8FAFC` | Gris très clair | Fond de toutes les pages | — | Texte `text` : 17,1 ; `text-muted` : 7,2 |
| `surface` `#FFFFFF` | Blanc | Barre latérale, cartes, champs, fenêtres, bulles de l'assistant | — | — |
| `surface-sunken` `#F1F5F9` | Gris clair | Zones en retrait, encadré de l'aveu d'ignorance | — | Texte `text-muted` : 6,9 |
| `text` `#0F172A` / `text-muted` `#475569` | Presque noir / ardoise | Texte courant et titres / dates, auteurs, aides | — | Voir ci-dessus |
| `text-disabled` `#94A3B8` | Gris | Éléments inactifs uniquement | Tout texte à lire | 2,6 (permis : la norme ne s'applique pas aux éléments inactifs) |
| `border` `#E2E8F0` | Gris clair | Bords des cartes, séparateurs (décor) | **Contour des champs** | — |
| `border-strong` `#64748B` | Gris moyen | Contour des champs, boutons secondaires, cases du code | — | Sur blanc : 4,8 |
| `shared` / `shared-soft` / `shared-border` | Bleu | Badge « Partagé », source partagée, bandeau « Interroge : Partagés uniquement » | Toute autre signification | 6,2 |
| `personal` / `personal-soft` / `personal-border` | Ambre | **Uniquement** l'espace personnel : badge « Personnel », onglet, coffre, source personnelle, avertissement avant verrouillage | « En préparation », avertissements généraux, décoration | 4,8 sur `personal-soft` ; 5,0 sur blanc |
| `personal-ring` `#D97706` | Ambre vif | Anneau de la minuterie du coffre (graphique) | Texte | 3,2 (graphique) |
| `success` / `success-dot` | Vert | Statut « Prêt », espace ouvert, confirmations | — | Texte : 5,5 ; la pastille est doublée du mot |
| `processing` / `processing-dot` | Gris-bleu | Statut « En préparation » | — | Texte : 7,6 ; pastille : 4,8 |
| `danger` / `danger-dot` / `danger-soft` | Rouge | Erreurs, statut « Erreur », bouton « Supprimer », code faux | Décoration | Texte : 6,5 ; texte blanc sur `danger` : 6,5 |
| `neutral` `#64748B` | Gris | Icône de l'aveu d'ignorance | — | Sur blanc : 4,8 |
| `toast` `#1E1B4B` | Indigo très foncé | Message flottant | — | Texte blanc : 16,0 |

**Règle d'or :** une couleur ne porte **jamais seule** une information (règle WCAG). Le privé a toujours l'icône 🔒 **et** le mot « Personnel » ; le partagé a le globe **et** le mot « Partagé » ; un statut a toujours sa pastille **et** son mot ; une erreur a toujours une icône **et** un message écrit.

**Couleurs vives d'état :** le vert `#10B981` et le rouge `#EF4444` sont trop pâles pour du texte (2,5 et 3,8 sur blanc). Ils ne servent qu'aux **pastilles** (petits ronds), et le mot est écrit dans la teinte foncée (`success`, `danger`).

**Mode sombre :** aucun dans le MVP (prévu en V2 par le PRD).

## Typography

**Une seule police : Inter.** C'est une police gratuite (Google Fonts), dessinée pour les écrans, très lisible même en petite taille. Elle est chargée par Next.js avec l'application (aucun appel à un site extérieur pendant l'utilisation). Police de secours : `system-ui, sans-serif`.

| Rôle | Taille | Graisse | Utilisation |
|---|---|---|---|
| `h1` | 24 px (22 px sur téléphone), lettres resserrées de 2 % | Demi-gras | Titre de page, « Bonjour Léa » |
| `h2` | 18 px | Demi-gras | Titre de section, de fenêtre, de volet |
| `h3` | 15 px | Moyen | Titre de carte, titre de document dans une liste |
| `body` | 14 px | Normal | Texte de l'interface : listes, champs, boutons |
| `reading` | **15 px**, interligne 1,65 | Normal | **Texte qu'on lit longtemps** : réponses de l'assistant, contenu d'un document [Décision : compromis entre 14 px (B) et 16 px (A)] |
| `label` | 13 px | Moyen | Libellés au-dessus des champs, liens de la barre latérale |
| `small` | 12 px | Moyen | Badges, sources, dates, ligne de preuve |
| `code-digit` | 20 px | Demi-gras, chiffres à largeur fixe | Les 6 cases du code personnel |

Règles :
- **12 px seulement pour les badges et les métadonnées** ; le texte qu'on lit est en 14 ou 15 px.
- Lignes de lecture limitées à `{spacing.reading-max}` (760 px) : au-delà, l'œil se perd.
- Tailles en `rem` dans le code, pour suivre le réglage de taille du navigateur (zoom jusqu'à 200 % sans perte, règle WCAG).
- Pas de texte tout en majuscules (sauf les petits intertitres de l'historique), pas d'italique long, pas de texte souligné qui ne soit pas un lien.

## Layout & Spacing

**Grille de 4 px.** Tous les espacements sont des multiples de 4 : 4, 8, 12, 16, 20, 24, 32, 40, 48 px.

| Taille d'écran | Nom | Mise en page |
|---|---|---|
| ≥ 1024 px | Ordinateur | **Barre latérale fixe à gauche** (250 px) ; contenu à droite, largeur max. `{spacing.content-max}` (1100 px), marges 32 px. Assistant : historique **à droite** du chat (280 px) |
| 768 à 1023 px | Tablette | Barre latérale rangée dans un volet, ouvert par le bouton ☰ **à droite** de la barre du haut ; marges 24 px ; historique de l'assistant dans un volet |
| < 768 px | Téléphone | Même volet ☰ à droite ; une seule colonne ; marges 16 px |
| 320 px | Plus petit téléphone | Tout reste lisible sans défilement horizontal (règle WCAG « redistribution ») |

- Espace entre deux cartes : 12 à 16 px ; entre deux sections : 24 px.
- **Zones cliquables** : 40 px de haut minimum sur ordinateur (`{spacing.control-height}`), **44 × 44 px sur téléphone** (`{spacing.touch-target}`). La norme demande 24 px.

## Elevation & Depth

Le relief reste discret : on distingue les niveaux surtout par le fond (gris très clair → carte blanche).

| Niveau | Ombre | Utilisation |
|---|---|---|
| 0 — à plat | bord `{colors.border}`, ombre `0 1px 2px rgba(15,23,42,.05)` | Cartes, listes, barre latérale |
| 1 — flottant | `0 12px 32px rgba(15,23,42,.16)` | Volet de lecture, volet du menu, palette « Ctrl + K » |
| 2 — fenêtre | même ombre + voile `rgba(15,23,42,.35)` derrière | Fenêtre du code, fenêtres de confirmation, fenêtre d'ajout |

## Shapes

Des coins arrondis mais pas ronds : l'outil reste « professionnel ».

- `{rounded.sm}` 6 px : squelettes de chargement, cases à cocher.
- `{rounded.md}` 8 px : boutons, champs, liens de la barre latérale, cases du code, encadrés.
- `{rounded.lg}` 12 px : cartes, fenêtres, bulles de conversation, coffre, résumé IA.
- `{rounded.full}` : badges, pilules de source, suggestions, avatar.

## Components

Chaque composant a ses états visibles : **normal, survol, focus clavier, désactivé**, et, s'il y a lieu, **chargement** et **erreur**. Le comportement (quand il apparaît, ce qu'il fait) est dans [EXPERIENCE.md](EXPERIENCE.md#composants--comportements).

**Focus clavier (pour tous les composants) :** anneau de 2 px `{colors.focus}` décalé de 2 px de l'élément. Il n'est jamais supprimé.

**Barre latérale (`sidebar`)** — fond blanc, bord droit `{colors.border}`, 250 px, pleine hauteur.
- En haut : le logo (symbole constellation + « NexaMind AI »).
- Les liens (`nav-link`) avec leur icône : Tableau de bord, Bibliothèque, Assistant IA, Administration (administrateur seulement). Lien actif (`nav-link-active`) : fond `{colors.ai-soft}`, texte indigo demi-gras.
- Un bouton discret « Rechercher… Ctrl K » sous les liens (signature S4).
- En bas : le **coffre personnel**, puis le profil (avatar, nom, rôle, bouton « Se déconnecter »).
- Tablette et téléphone : une barre du haut (logo à gauche ; à droite, le bouton **☰** de 44 × 44 px). Le ☰ ouvre la barre latérale dans un volet qui glisse depuis la droite, niveau 1, avec un voile derrière ; il devient ✕ quand le volet est ouvert.

**Coffre personnel (`vault-widget`)** — carte en bas de la barre latérale, toujours visible.
- Verrouillé : fond ambre pâle, « 🔒 Espace perso verrouillé », « Vos dossiers clients sont masqués. », bouton secondaire « Ouvrir ».
- Ouvert : fond vert pâle, « 🔓 Espace perso ouvert », **anneau de minuterie** ambre qui se vide en 15 minutes avec les minutes restantes au centre (signature S3), bouton secondaire « Verrouiller ».
- À créer : fond ambre pâle, « Créez votre espace personnel », bouton « Créer ».

**Boutons**
| Variante | Apparence | Usage |
|---|---|---|
| `button-primary` | Fond indigo, texte blanc ; survol `{colors.primary-hover}` | **Une seule** action principale par zone : « Envoyer », « Ajouter le document », « Ouvrir » |
| `button-secondary` | Fond blanc, contour `{colors.border-strong}`, texte `{colors.text}` | Actions secondaires : « Annuler », « Modifier », « Verrouiller » |
| `button-ghost` | Sans fond, texte indigo ; survol fond `{colors.ai-soft}` | Actions légères : « Voir la bibliothèque », « Code oublié ? » |
| `button-danger` | Fond rouge `{colors.danger}`, texte blanc | Uniquement dans la fenêtre de confirmation d'une suppression ; ailleurs, « Supprimer » est un bouton secondaire au texte rouge |

Hauteur 40 px (44 px sur téléphone), texte 14 px moyen, marge intérieure 14 px. Une icône de 18 px peut précéder le texte. **Désactivé** : fond `{colors.surface-sunken}`, texte `{colors.text-disabled}`, et la raison est écrite à côté. **Chargement** : une petite roue remplace l'icône, le texte devient « Envoi… », le bouton ne peut plus être cliqué deux fois.

**Champs de saisie (`input`)** — fond blanc, contour `{colors.border-strong}`, hauteur 40 px, coins 8 px. Libellé `label` toujours visible **au-dessus** (pour une barre de recherche avec loupe, le libellé est lu par les lecteurs d'écran). Aide en `small` en dessous. **Erreur** : contour `{colors.danger}` de 2 px, icône ⚠ et message rouge sous le champ.

**Cases du code personnel (`code-input-cell`)** — 6 cases de 44 × 52 px (40 × 48 px sur téléphone), espacées de 8 px, chiffres `code-digit` centrés. Erreur : fond rouge pâle et contours rouges. Bloqué : cases grisées.

**Carte (`card`)** — fond blanc, bord `{colors.border}`, coins 12 px, marge intérieure 16 à 20 px.

**Ligne de document** — titre `h3` (c'est le lien) suivi du statut ; en dessous, badge « Partagé » ou « Personnel », catégorie, format, auteur et date en `small`, et le badge « Nouveau » s'il y a lieu (signature S6). « Partagé » est une icône et un mot, sans fond ni bord. Dans la liste, la catégorie est un lien souligné qui filtre. Seul ce qui se clique en a l'air. À droite : « Télécharger » pour tous, puis « Modifier » et « Supprimer », **affichés uniquement si l'utilisateur a le droit**. Sur téléphone, « Télécharger » prend toute la largeur et les deux autres partagent la ligne suivante. Une ligne personnelle a un bord ambre pâle.

**Badges** (12 px, coins ronds)
- Partagé (`badge-shared`) : globe + « Partagé », sans fond ni bord. Personnel (`badge-personal`) : cadenas + « Personnel ».
- Catégorie (`badge-category`) : fond blanc, bord clair, texte ardoise.
- Rôle (`badge-role`) : « Collaborateur » ou « Administrateur », à côté du « Bonjour ».
- Nouveau (`badge-new`) : « Nouveau », indigo foncé sur indigo pâle.
- Statut : pastille de 8 px + mot : « Prêt » (vert), « En préparation » (gris-bleu), « Erreur » (rouge). « À préparer » : cercle gris vide, jamais de rouge [2026-12-30].

**Bulles de conversation**
- Question de l'utilisateur (`chat-bubble-user`) : à droite, fond indigo, texte blanc, largeur max. 80 %.
- Réponse de l'assistant (`chat-bubble-assistant`) : à gauche, fond blanc, bord clair, texte `reading`, précédée du symbole constellation dans un rond indigo pâle.
- Sous chaque réponse, dans cet ordre : la **ligne de preuve** (signature S2), les **sources citées**, puis « À lire aussi ».

**Bandeau du périmètre (`scope-banner`)** — en haut du chat, pleine largeur : « 🌐 Interroge : Partagés uniquement » (bleu) avec le lien « Ouvrir mon espace », ou « 🔓 Interroge : Partagés + Espace personnel » (ambre).

**Pilule de source (`source-pill`)** — pilule cliquable de 32 px de haut : globe + titre du document (bleu), ou cadenas + « Personnel · titre » (ambre). Le clic ouvre le volet de lecture, au passage cité.

**Ligne de preuve (`proof-line`)** (signature S2) — une ligne `small` ardoise sous la réponse : « ✓ Fondée sur 3 passages de 2 documents · mis à jour il y a 4 jours ».

**Aveu d'ignorance (`ignorance-box`)** — encadré gris `{colors.surface-sunken}`, icône ⓘ grise, titre « Je n'ai pas trouvé cette information », texte ardoise ; pas de rouge : ce n'est pas une erreur.

**Volet de lecture (`drawer`)** — glisse depuis la droite, 480 px (plein écran sur téléphone), niveau 1, voile derrière. En-tête : badges, titre `h2`, catégorie · auteur · date, bouton ✕. Puis le **résumé IA en 3 points** (`summary-box`, fond indigo pâle), le contenu complet en `reading`, et le lien « Ouvrir la page du document ». Ouvert depuis une source : le **passage cité est surligné** (`passage-highlight` : fond `{colors.highlight}` et barre indigo de 3 px à gauche) et le volet défile jusqu'à lui (signature S1).

**Encadrés (`alert-*`)** — bande avec icône à gauche, titre en gras, texte, action éventuelle. Erreur : rouge pâle, bord rouge clair, texte rouge foncé. Succès : vert pâle. Personnel (avertissement avant verrouillage, espace archivé) : ambre pâle. Information : gris `{colors.surface-sunken}`.

**Message flottant (`toast`)** — en bas au centre (pleine largeur sur téléphone), fond `{colors.toast}`, texte blanc, coins 8 px. Disparaît après 6 secondes, sauf s'il contient un bouton.

**Squelette de chargement (`skeleton`)** — blocs `{colors.skeleton}` qui ont la forme du contenu attendu et clignotent doucement (arrêtés si l'utilisateur a demandé de réduire les animations).

**Fenêtre (`modal`)** — fond blanc, coins 12 px, marge 24 px, largeur 440 px, voile sombre derrière. Titre `h2`, texte, puis les boutons alignés à droite (empilés sur téléphone, action principale en premier). La fenêtre du code personnel suit ce modèle.

**Palette « Ctrl + K » (`command-palette`)** (signature S4) — fenêtre de 560 px en haut de l'écran : un champ « Posez une question ou cherchez un document… », puis les suggestions et les 3 derniers documents ouverts.

**État vide** — une petite illustration au trait sur le thème de la constellation (indigo pâle ; ambre pour l'espace personnel), un titre `h2`, une phrase d'explication, **une seule** action principale.

**Avatar** — cercle de 34 px, initiales indigo foncé sur indigo pâle.

## Touches signature

Sept petits détails, ajoutés le 2026-12-21 pour que NexaMind AI ne ressemble pas aux autres projets du même challenge. **Toutes retenues par le porteur de projet le 2026-12-21** ; S6 est devenue facultative le 2026-12-22. Chacune est simple à construire et sert le but du produit : **prouver d'où viennent les réponses et protéger le privé**. Leur comportement est décrit dans [EXPERIENCE.md](EXPERIENCE.md#touches-signature), avec la version affichée [avant l'arrivée de l'IA](EXPERIENCE.md#avant-larrivée-de-lia).

| # | Nom | Ce qu'on voit | Pourquoi c'est utile |
|---|---|---|---|
| S1 | **Passage surligné** | En ouvrant une source depuis une réponse, le volet défile jusqu'au passage utilisé, surligné en indigo pâle avec une barre à gauche | On vérifie la réponse en 2 secondes, sans relire tout le document |
| S2 | **Ligne de preuve** | « ✓ Fondée sur 3 passages de 2 documents · mis à jour il y a 4 jours » sous chaque réponse | Rassure, et montre si l'information risque d'être ancienne (un besoin du collaborateur dans le PRD) |
| S3 | **Coffre à minuterie** | Dans le coffre ouvert, un anneau ambre se vide en 15 minutes, avec les minutes restantes | Le verrouillage automatique n'est jamais une surprise |
| S4 | **Ctrl + K** | Depuis n'importe quelle page, Ctrl + K (⌘ + K sur Mac) ouvre une palette pour poser une question ou chercher un document | Le geste rapide des outils modernes (Linear, Notion) |
| S5 | **Premiers pas** | Sur le tableau de bord d'un nouvel utilisateur, 3 étapes à cocher : créer son compte, poser une première question, créer son espace personnel | Aide à réussir en moins de 3 minutes (OKR-6) |
| S6 | **Nouveau depuis votre visite** | « 3 nouveaux documents depuis votre dernière visite » sous le « Bonjour », et un badge « Nouveau » sur ces documents | On voit tout de suite ce qui a changé |
| S7 | **Constellation vivante** | Le symbole de l'IA est une constellation ; pendant la recherche, ses points s'allument l'un après l'autre (immobiles si les animations sont réduites) | Une identité propre, au lieu des trois petits points habituels |

## Do's and Don'ts

| À faire | À ne pas faire |
|---|---|
| Écrire les noms des jetons (`{colors.primary}`), jamais les codes couleur directement dans les écrans | Inventer une nouvelle couleur pour un cas particulier |
| Réserver l'ambre à l'espace personnel | Utiliser l'ambre pour « En préparation » ou pour décorer |
| Toujours doubler la couleur par une icône et un mot (🌐 Partagé, 🔒 Personnel, ⚠ Erreur) | Faire comprendre un état par la couleur seule |
| Une seule action principale (bouton indigo) par zone | Deux boutons indigo côte à côte |
| Écrire les états en teinte foncée et garder la couleur vive pour la pastille | Écrire « Prêt » en vert vif ou « Erreur » en rouge vif |
| Contour `{colors.border-strong}` pour les champs | Contour gris très clair sur un champ (invisible pour beaucoup) |
| Garder l'anneau de focus visible | Supprimer le contour au clic (`outline: none` sans remplacement) |
| Afficher Modifier et Supprimer uniquement à ceux qui ont le droit | Afficher un bouton grisé « réservé à l'administrateur » |
| Montrer la preuve (sources, passage surligné, ligne de preuve) | Ajouter un dégradé violet « magique » pour faire IA |
| Garder les numéros de règle (INV-24…) dans les documents de conception | Les afficher à l'écran pour l'utilisateur |
