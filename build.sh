#!/usr/bin/env bash
# Baut die Website (docs/index.html) aus skizzenblock.html.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p docs
{
  printf '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n'
  printf '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
  printf '<meta name="description" content="Schreib, was du sehen willst, und ein Bleistift zeichnet es Strich für Strich.">\n'
  printf '<link rel="icon" href="favicon.svg" type="image/svg+xml">\n'
  printf '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%%}[hidden]{display:none!important}</style>\n'
  printf '</head>\n<body>\n'
  cat skizzenblock.html
  printf '\n</body>\n</html>\n'
} > docs/index.html
echo "docs/index.html gebaut"
