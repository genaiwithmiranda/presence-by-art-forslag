#!/usr/bin/env bash
# Bygger sajten för GitHub Pages och lägger den färdiga sajten på grenen gh-pages.
# Kör från projektmappen: npm run publicera
set -euo pipefail
REPO=$(basename "$(git rev-parse --show-toplevel)")
ORIGIN=$(git remote get-url origin)
UT=$(mktemp -d)
BASE_PATH="/$REPO" npx astro build --outDir "$UT"
touch "$UT/.nojekyll"   # annars hoppar GitHub över mappen _astro
cd "$UT"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name)" -c user.email="$(git -C "$OLDPWD" config user.email)" commit -q -m "Publicera demo"
git push -q -f "$ORIGIN" gh-pages
echo "Publicerat: https://$(echo "$ORIGIN" | sed -E 's#.*github.com[:/]([^/]+)/.*#\1#').github.io/$REPO/"
