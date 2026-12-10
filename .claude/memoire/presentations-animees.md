---
name: presentations-animees
description: Présentations animées (motion graphic) par module du cours 420-4D4 — intention de l'auteur, état au 2026-12-10 (08 fait et poussé), suite prévue (narration par synthèse de sa voix, autres modules)
metadata:
  type: project
---

Le 2026-12-10, l'auteur a demandé une présentation multimédia « motion graphic » **pour chacun des
modules** du cours, en commençant par le document 08. Ses critères, dans ses mots : les grandes
lignes sans détails pointus; conserver le look and feel du site; un bouton d'accès dans la carte du
document; dynamique et hautement professionnelle; prévoir, à une prochaine étape, une narration à
partir d'une synthèse de sa voix.

État au 2026-12-10 : le 08 est fait, commité et poussé à sa demande (donc publié). Lecteur
réutilisable (`_layouts/presentation.html`, `assets/js/presentation.js`,
`assets/css/presentation.css`) et une page par module dans `Presentations/` (modèle :
`Presentations/08-Dockerfile-Introduction.html`, 9 scènes, 2 min 55). Tout est décrit dans GUIDE.md,
section « Présentations animées » — la lire avant de faire un autre module.

**Why:** d'autres modules suivront, et l'étape de la narration reste à faire.

**How to apply:**
- Suite prévue, dans l'ordre (plan de Claude, à confirmer par l'auteur) : 1) narration du 08 — il
  doit relire le texte des `<p class="narration">` et dire quel outil de synthèse de voix il utilise;
  un fichier audio par scène dans `Presentations/audio/08/01.mp3…`, détecté seul par le lecteur;
  2) recopier `assets/js/accueil.js` et `assets/css/cours.css` (bouton « Présentation ») dans les
  autres sites, voir [[sites-ve2cuy-depots]]; 3) les autres modules.
- Autre module : copier la structure du 08 (scènes, `<p class="narration">`, `data-a` et `--t`),
  ajouter le lien `[Présentation](Presentations/…html)` sur la ligne de la carte dans `index.md`.
- Vérification : un vrai build Jekyll (`outils/apercu.sh` ou l'image « en classe » sur le Mac,
  [[jekyll-par-docker]] sur Windows), puis le lecteur dans un fureteur; `?scene=N&t=S` ouvre une
  scène arrêtée à un moment précis. Le 2026-12-10, le 08 a passé ces vérifications.
- Choix de conception à garder : canevas de 1600 × 900 mis à l'échelle; animations en CSS, décalées
  par `--t`, étirées par `--k` quand la voix est plus longue que prévu; sous-titres tirés du texte
  de la narration; aucune bibliothèque externe; thèmes clair et sombre par les couleurs du site.
