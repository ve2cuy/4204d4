---
name: sites-ve2cuy-depots
description: Carte des dépôts des sites de l'auteur (site principal, cours, image Docker « en classe ») et où sont les conventions communes — à consulter avant de toucher aux fichiers partagés
metadata:
  type: reference
---

Précisé par l'auteur le 2026-12-10 :

- **Site principal** : <https://github.com/ve2cuy/ve2cuy.github.io> (publié sur
  <https://ve2cuy.github.io/>; le menu des sites de cours y mène). Même recette Jekyll que les cours
  (`index.md`, `_layouts/`, `assets/`, `outils/apercu.sh`). Pas de Dockerfile.
- **Image Docker « en classe »** (`alainboudreault/ve2cuy-classe`) : `Dockerfile`, `compose.yaml` et
  `docker/` du dépôt ve2cuy-site. Elle construit 4201c4, 4203c3 et 4204d4 avec le Jekyll de GitHub
  Pages et les sert par nginx. Un cours depuis sa copie locale :
  `docker build --build-context cours-4204d4=../4204d4 -t ve2cuy-classe:essai .` — c'est l'aperçu
  habituel de l'auteur.
- **Conventions** : le `CLAUDE.md` et `Directives-de-mise-en-forme-des-cours.md` de ve2cuy-site
  (recette des cours, pièges, consignes de l'auteur). Les lire avant un travail de fond sur un site
  de cours.
- **Fichiers communs** aux sites (`_layouts/default.html`, `_layouts/accueil.html`,
  `assets/js/{accueil,session,theme,quiz}.js`, `assets/css/{cours,ve2cuy}.css`, `outils/`) : modifier
  l'un = copier dans les autres, après comparaison. Le 2026-12-10, `accueil.js` et `cours.css` du
  4204d4 ont reçu le bouton « Présentation » ([[presentations-animees]]) et n'avaient pas encore été
  recopiés ailleurs. Avant ce changement, ils étaient identiques à ceux du 4201c4.

L'auteur travaille sur un Mac et sur un poste Windows : vérifier `git status -sb` avant de se fier à
une copie locale. Le 2026-12-10, sur le poste Windows, ve2cuy.github.io a été mis à jour
(`git pull --ff-only`, 4 commits) et ve2cuy-site n'y était pas cloné.
