#!/bin/sh
# Copia o motor do site para cada loja, sem mexer no dados.js dela.
cd "$(dirname "$0")"
for loja in */; do loja=${loja%/}; [ "$loja" = site ] || [ ! -f "$loja/dados.js" ] && continue
  for f in site/*; do [ "$(basename "$f")" = dados.js ] || cp -r "$f" "$loja/"; done; echo "ok: $loja"; done
