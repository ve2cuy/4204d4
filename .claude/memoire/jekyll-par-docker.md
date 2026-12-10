---
name: jekyll-par-docker
description: Comment faire un vrai build Jekyll (GitHub Pages) d'un site de cours sans Ruby, par Docker — utile surtout sur le poste Windows; pièges rencontrés le 2026-12-10
metadata:
  type: reference
---

Le poste Windows n'a ni Ruby ni Jekyll; `outils/apercu.sh` est fait pour le Mac. Deux façons d'obtenir
un vrai build par Docker, essayées le 2026-12-10 :

1. **L'image de l'action du workflow** (`ghcr.io/actions/jekyll-build-pages:v1.0.13`), dépôt monté en
   lecture seule, sortie dans un autre dossier, sans réseau :

   ```bash
   docker run --rm --network none \
     -v "<dépôt 4204d4>:/github/workspace:ro" -v "<dossier de sortie>:/sortie" \
     -e GITHUB_WORKSPACE=/github/workspace -e GITHUB_REPOSITORY=ve2cuy/4204d4 \
     -e INPUT_SOURCE=./ -e INPUT_DESTINATION=../../sortie -e INPUT_VERBOSE=false -e INPUT_FUTURE=false \
     ghcr.io/actions/jekyll-build-pages:v1.0.13
   ```

   Servir ensuite le dossier sous `/4204d4/` (à cause de `baseurl`). L'avertissement « faraday-retry »
   est sans conséquence.

2. **L'image « en classe » de ve2cuy-site**, avec la copie locale du cours (voir
   [[sites-ve2cuy-depots]]) : c'est l'aperçu habituel de l'auteur.

Pièges sous Windows :

- Cloner ve2cuy-site avec `git -c core.autocrlf=false clone …` : sinon `docker/liens-locaux.sh` passe
  en CRLF et la construction échoue à la dernière étape (`set: Illegal option -`).
- Démarrer Docker Desktop relance les conteneurs à redémarrage automatique du poste : vérifier les
  ports pris (`docker ps`) avant de publier celui de l'aperçu, et le signaler à l'auteur.
- Lancer l'aperçu sans `--restart unless-stopped` s'il ne doit pas revenir à chaque démarrage.
