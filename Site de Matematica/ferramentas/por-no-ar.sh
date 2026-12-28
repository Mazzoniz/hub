#!/bin/sh
# Copia o site para a pasta degrau/ do repositório demos. Uso: ferramentas/por-no-ar.sh <pasta do demos>
set -e
[ -d "$1/.git" ] || { echo "Informe a pasta do repositório demos"; exit 1; }
mkdir -p "$1/degrau"
cp -r "$(dirname "$0")/../site/." "$1/degrau/"
echo "Copiado. Agora faça commit e push em $1"
