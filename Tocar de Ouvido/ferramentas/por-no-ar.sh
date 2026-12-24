#!/bin/sh
# Copia o site para a pasta near/ do repositório demos. Uso: ferramentas/por-no-ar.sh <pasta do demos>
set -e
[ -d "$1/.git" ] || { echo "Informe a pasta do repositório demos"; exit 1; }
mkdir -p "$1/near"
cp -r "$(dirname "$0")/../site/." "$1/near/"
echo "Copiado. Agora faça commit e push em $1"
