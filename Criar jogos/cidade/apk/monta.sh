#!/usr/bin/env bash
# Monta o .apk do jogo sem Android Studio e sem NDK. Uso: ./monta.sh [saida.apk]
# Precisa (Ubuntu): apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java clang lld default-jdk-headless
# e: rustup target add aarch64-linux-android armv7-linux-androideabi; e o playwright do Node, para o teste de abrir
set -euo pipefail; unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS
AQUI="$(cd "$(dirname "$0")" && pwd)"; JOGO="$AQUI/.."; SAIDA="$(realpath -m "${1:-$AQUI/cidade-da-lua.apk}")"
T="${TRABALHO:-/tmp/cidade-apk}"; JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
rm -rf "$T/jogo" "$T/pacote" "$T/classes" "$T/falsas"; mkdir -p "$T"/{jogo/img,pacote,classes,falsas}
# 1. só o que o jogo usa
cp "$JOGO"/{index.html,jogo.css} "$JOGO"/*.js "$T/jogo/"; cp "$JOGO"/img/{rec-*,fun-*,zitcent}.webp "$T/jogo/img/"; cp -r "$JOGO"/{m3d,fontes,sons} "$T/jogo/"; rm -f "$T"/jogo/sons/*.{md,mp3}
# a peça do 3D não fica no hub: vem de THREE (padrão: ../mecha/node_modules/three/build). Sem ela o aplicativo para em "Abrindo a cidade..."
TRES="${THREE:-$JOGO/../mecha/node_modules/three/build}"; cp "$TRES"/three.{core,module}.js "$T/jogo/" || { echo "faltou a peça do 3D: defina THREE com a pasta three/build"; exit 1; }
# 2. bibliotecas do Android: aqui só o nome delas, o celular tem as verdadeiras
export CARGO_TARGET_DIR="$T/alvo" JOGO="$T/jogo"
cargo test --release --quiet --manifest-path "$AQUI/Cargo.toml"
cargo build --release --quiet --features ponte --manifest-path "$AQUI/Cargo.toml"; mkdir -p "$T/teste"
javac -d "$T/teste" "$AQUI/teste/Jogo.java"; java -Djava.library.path="$T/alvo/release" -cp "$T/teste" br.cidadedalua.Jogo "$T/teste" "$T/jogo"
# abre o jogo num navegador de tela de celular, com cada arquivo saindo de dentro do programa; se a cidade não abrir, não monta
java -Djava.library.path="$T/alvo/release" -cp "$T/teste" br.cidadedalua.Jogo "$T/teste" "$T/jogo" 8123 & SERVE=$!; trap 'kill $SERVE 2>/dev/null || true' EXIT
sleep 2; node "$AQUI/teste/abre.mjs" http://localhost:8123/index.html; kill $SERVE; trap - EXIT
for par in aarch64-linux-android:arm64-v8a:aarch64-linux-android24 armv7-linux-androideabi:armeabi-v7a:armv7a-linux-androideabi24; do
  IFS=: read -r alvo abi trip <<<"$par"; D="$T/falsas/$abi"; mkdir -p "$D" "$T/pacote/lib/$abi"
  echo > "$D/vazio.c"; for l in c m dl log; do clang --target="$trip" -fuse-ld=lld -nostdlib -shared -Wl,-soname,lib$l.so "$D/vazio.c" -o "$D/lib$l.so"; done
  clang --target="$trip" -c "$D/vazio.c" -o "$D/vazio.o"; for l in gcc unwind; do ar rcs "$D/lib$l.a" "$D/vazio.o"; done
  printf '#!/bin/sh\nexec clang --target=%s -fuse-ld=lld -nostdlib -L"%s" "$@" -Wl,--unresolved-symbols=ignore-all -Wl,-z,max-page-size=16384 -Wl,-soname,libcidade.so -Wl,--no-as-needed -lc -lm -ldl -llog\n' "$trip" "$D" > "$D/liga"; chmod +x "$D/liga"
  V="CARGO_TARGET_$(echo "$alvo" | tr 'a-z-' 'A-Z_')_LINKER"; env "$V=$D/liga" cargo build --release --quiet --target "$alvo" --manifest-path "$AQUI/Cargo.toml"
  [ "$(readelf -d "$T/alvo/$alvo/release/libcidade.so" | grep -c NEEDED)" = 4 ] || { echo "faltou ligar com o Android"; exit 1; }
  cp "$T/alvo/$alvo/release/libcidade.so" "$T/pacote/lib/$abi/"
done
# 3. casca em Java, manifesto e ícone
javac --release 8 -nowarn -cp "$JAR" -d "$T/classes" "$AQUI/java/br/cidadedalua/Jogo.java"
dalvik-exchange --dex --min-sdk-version=24 --output="$T/pacote/classes.dex" "$T/classes"
aapt package -f -M "$AQUI/AndroidManifest.xml" -S "$AQUI/res" -I "$JAR" -F "$T/cru.apk"
(cd "$T/pacote" && zip -q -r -0 "$T/cru.apk" classes.dex lib)
zipalign -f -p 4 "$T/cru.apk" "$T/alinhado.apk"
# 4. assinatura de teste, criada na hora e guardada fora do hub
CH="${CHAVE:-$HOME/.cidade-teste.jks}"; [ -f "$CH" ] || keytool -genkeypair -keystore "$CH" -storepass android -keypass android -alias teste -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Cidade da Lua teste" >/dev/null 2>&1
apksigner sign --ks "$CH" --ks-pass pass:android --min-sdk-version 24 --out "$SAIDA" "$T/alinhado.apk"
apksigner verify --min-sdk-version 24 "$SAIDA"; rm -f "$SAIDA.idsig"; ls -lh "$SAIDA"
