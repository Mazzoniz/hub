#!/bin/sh
# Baixa as gravações livres (CC0) e monta sons/jogo.bin. Precisa de npm, ffmpeg e numpy. Rode na pasta Gameee.
set -e; G=$(pwd); S="$G/../skills/sons-e-musica-livres/ferramentas"; D=$(mktemp -d); mkdir -p "$D/a" "$D/b"
(cd "$D/a" && npm pack game-sound-effects@0.2.6 --ignore-scripts >/dev/null 2>&1 && tar xzf ./*.tgz); (cd "$D/b" && npm pack @netforge/asset-library-files@0.2.0 --ignore-scripts >/dev/null 2>&1 && tar xzf ./*.tgz)
python3 -I "$S/sons.py" "$D/a/package/public/sounds" "$D/fx" >/dev/null; python3 -I "$S/musica.py" "$D/a/package/public/sounds" "$D/b/package/library/audio/music" "$D/mus" >/dev/null
python3 -I "$G/ferramentas/juntar_sons.py" "$D/fx" "$D/mus" "$G/sons"
