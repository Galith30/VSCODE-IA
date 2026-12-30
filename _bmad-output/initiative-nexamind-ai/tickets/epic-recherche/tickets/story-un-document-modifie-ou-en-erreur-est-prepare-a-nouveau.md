---
id: 2
type: story
title: "4.1b — Préparer à nouveau un document modifié ou en erreur"
parent: epic-recherche
covers: [E03-REQ-05, E03-REQ-06, E03-REQ-07, E03-REQ-08, E03-REQ-12]
invariants: [INV-25, INV-26]
okrs: [OKR-5]
context: [docs/DESIGN.md, docs/EXPERIENCE.md, docs/ARCHITECTURE.md]
after: [1]
refined: true
hitl: true
risk: high
---

# 4.1b — Préparer à nouveau un document modifié ou en erreur

## Critères

| Critère | Résultat attendu | Contrôle |
| --- | --- | --- |
| Texte ou fichier changé | Anciens passages retirés aussitôt, « En préparation », puis « Prêt » | Essai à l'écran, script SQL |
| Titre changé | Le titre fait partie de ce que lit l'IA : le document est aussi préparé à nouveau | Test automatique, script SQL |
| Catégorie ou mots-clés seuls | Aucune nouvelle préparation | Script SQL |
| IA coupée | « Erreur », la raison et « Réessayer » ; le document reste lisible | Essai à l'écran |
| « Trop de demandes » | 3 nouveaux essais au maximum, puis « Erreur » | Test automatique, faux Gemini |
| Serveur arrêté | Sans nouvelle depuis 2 minutes : « Erreur » et « Réessayer » | Script SQL |
| Relance interdite | B et l'administrateur ne relancent pas un dossier de A ; A non plus si son espace est verrouillé | Script SQL |

## Hors de cette fiche

Documents déjà présents (4.3) : ils n'affichent aucun statut jusque-là, sauf si on modifie leur texte ou leur titre.

## References

- parent — [E03](../epic-recherche.md)
- plan commun du lot — [plan-lot-1-preparation-et-limites.md](plan-lot-1-preparation-et-limites.md)
