#!/bin/bash
# Prepara as notas do Salamander Grand Piano (Alexander Holm, CC-BY 3.0).
# Uso: gerar-piano.sh PASTA_COM_FLAC   (arquivos A1.flac, C2.flac, D#2.flac...)
# Origem: https://github.com/sfzinstruments/SalamanderGrandPiano (camada v9)
set -e
saida="$(cd "$(dirname "$0")/.." && pwd)/site/audio/piano"; mkdir -p "$saida"
declare -A SEMI=([C]=0 ['D#']=3 ['F#']=6 [A]=9)
for n in D#2 F#2 A2 C3 D#3 F#3 A3 C4 D#4 F#4 A4 C5 D#5 F#5 A5 C6; do
  o=${n: -1}; l=${n%?}; m=$(( (o+1)*12 + ${SEMI[$l]} ))
  # Tira o silêncio inicial, junta em mono e iguala o volume do primeiro segundo.
  base="silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.004,pan=mono|c0=0.5*c0+0.5*c1,atrim=0:4.2"
  v=$(ffmpeg -hide_banner -i "$1/$n.flac" -af "$base,atrim=0:1,volumedetect" -f null - 2>&1 | sed -n 's/.*mean_volume: \(.*\) dB/\1/p')
  ffmpeg -v error -y -i "$1/$n.flac" -af "$base,volume=$(python3 -c "print(-24-($v))")dB,afade=t=out:st=3.4:d=0.8" -ar 32000 -c:a libmp3lame -b:a 80k -map_metadata -1 "$saida/$m.mp3"
  echo "$n -> $m: $v dB, pico $(ffmpeg -hide_banner -i "$saida/$m.mp3" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: //p')"
done
