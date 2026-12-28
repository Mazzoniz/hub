#!/bin/bash
# Prepara os sons do jogo a partir dos pacotes grátis da Kenney (kenney.nl, licença CC0), já abertos numa pasta.
# uso: ferramentas/sons.sh <pasta do RPG Audio> [pasta do Impact Sounds]
# Os .mp3 ficam fora do hub (são de terceiros); rode de novo para refazer. Depois confira a tabela SONS em som.js.
set -e; A="$1/Audio"; I="${2:-/nada}/Audio"; D="$(cd "$(dirname "$0")/.." && pwd)/sons"; mkdir -p "$D"; rm -f "$D"/*.mp3
faz() { # nome filtro arquivos... : corta o silêncio do começo, iguala o volume e grava nome1, nome2...
  local nome=$1 filtro=$2 n=1 f pico; shift 2
  for f in "$@"; do [ -f "$f" ] || { echo "falta $f"; exit 1; }
    pico=$(ffmpeg -hide_banner -i "$f" -af "$filtro,volumedetect" -f null - 2>&1 | sed -n 's/.*max_volume: \(.*\) dB/\1/p')
    ffmpeg -v error -y -i "$f" -af "silenceremove=start_periods=1:start_threshold=-45dB,$filtro,volume=$(awk "BEGIN{print -3-($pico)}")dB" -ac 1 -ar 44100 -b:a 80k "$D/$nome$n.mp3"; n=$((n+1)); done; }
faz botao "atrim=0:0.2,afade=t=out:st=0.1:d=0.1" "$A"/metalLatch.ogg "$A"/metalClick.ogg
faz passo "lowpass=f=2600,atrim=0:0.3,afade=t=out:st=0.15:d=0.15" "$A"/cloth2.ogg "$A"/cloth3.ogg "$A"/cloth4.ogg "$A"/handleSmallLeather2.ogg
faz moeda "anull" "$A"/handleCoins2.ogg
faz achou "anull" "$A"/handleCoins.ogg
faz compra "anull" "$A"/handleCoins.ogg "$A"/handleCoins2.ogg
faz porta "anull" "$A"/doorOpen_1.ogg "$A"/doorOpen_2.ogg
faz desvia "highpass=f=300" "$A"/cloth1.ogg "$A"/clothBelt.ogg
faz cai "asetrate=33000,aresample=44100" "$A"/doorClose_1.ogg "$A"/doorClose_4.ogg
faz evolui "anull" "$A"/metalPot1.ogg
faz engole "asetrate=36000,aresample=44100" "$A"/handleSmallLeather.ogg "$A"/dropLeather.ogg
if [ -d "$I" ]; then
  faz golpe "anull" "$I"/impactPunch_heavy_00{0,1,2,3}.ogg
  faz el_sucata "anull" "$I"/impactPlate_heavy_00{0,1,2}.ogg
  faz el_terra "anull" "$I"/impactMining_00{0,1,2}.ogg
  faz el_gelo "anull" "$I"/impactGlass_medium_00{0,1,2}.ogg
  faz el_cristal "anull" "$I"/impactGlass_heavy_00{0,1,2}.ogg
  faz el_mata "anull" "$I"/impactWood_heavy_00{0,1,2}.ogg
  faz el_veneno "anull" "$I"/impactSoft_heavy_00{0,1,2}.ogg
  faz el_agua "anull" "$I"/impactSoft_medium_00{0,1,2}.ogg
  faz el_luz "anull" "$I"/impactBell_heavy_00{0,1,2}.ogg
else
  faz golpe "anull" "$A"/chop.ogg "$A"/dropLeather.ogg "$A"/bookPlace1.ogg
  faz el_sucata "atrim=0:0.7,afade=t=out:st=0.4:d=0.3" "$A"/metalPot{1,2,3}.ogg
  faz el_terra "asetrate=32000,aresample=44100" "$A"/bookPlace{1,2,3}.ogg
  faz el_gelo "anull" "$A"/knifeSlice.ogg "$A"/knifeSlice2.ogg
  faz el_cristal "asetrate=54000,aresample=44100" "$A"/metalLatch.ogg "$A"/metalPot3.ogg
  faz el_mata "anull" "$A"/creak3.ogg "$A"/chop.ogg
  faz el_veneno "asetrate=34000,aresample=44100" "$A"/handleSmallLeather.ogg "$A"/handleSmallLeather2.ogg
  faz el_agua "asetrate=36000,aresample=44100" "$A"/cloth1.ogg "$A"/cloth2.ogg
  faz el_luz "asetrate=50000,aresample=44100" "$A"/metalPot2.ogg
fi
cat > "$D/ORIGEM.md" <<T
# De onde vêm os sons
Gravações de Kenney Vleugels (kenney.nl): pacote RPG Audio$([ -d "$I" ] && echo " e Impact Sounds"), licença CC0 1.0 (uso livre, também para vender; crédito não é obrigatório).
Os cortes e tons são feitos por \`ferramentas/sons.sh\`. Os .mp3 não ficam no hub.
T
echo "tomadas:"; ls "$D"/*.mp3 | sed 's/.*\///; s/[0-9]*\.mp3//' | sort | uniq -c; du -sh "$D"
