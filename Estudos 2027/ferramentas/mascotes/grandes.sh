f(){ timeout 100 node folha.mjs /tmp/$1.png "c=$2&n=3&s=600&l=${3:--1}" 1800 1800; }
f g1 nexo:violao,nexo:ingles,nexo:japones & f g2 nexo:matematica,nexo:metas,nexo:boasvindas & f g3 lume:biblia,lume:violino,lume:teclado & f g4 lume:inteligencia,lume:lembretes,lume:salvos & f g5 byte:gastos,byte:resumo,byte:contapaga & wait
