#!/usr/bin/env bash
# Yayınlanacak statik dosyaları _site/ altına kopyalar.
# .github, gizli ayar dosyaları ve üretilen klasör siteye girmez.
set -euo pipefail

cd "$(dirname "$0")/../.."

dest="${1:-_site}"
rm -rf "$dest"
mkdir -p "$dest"

rsync -a \
  --exclude '.git/' \
  --exclude '.github/' \
  --exclude '_site/' \
  --exclude '.DS_Store' \
  --exclude '.htmlvalidate.json' \
  --exclude '.lychee.toml' \
  --exclude '.gitignore' \
  ./ "$dest/"

# Jekyll'in dosyaları dönüştürmemesi için.
touch "$dest/.nojekyll"

echo "Site hazır: $dest"
