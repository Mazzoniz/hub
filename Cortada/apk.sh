#!/bin/bash
# Monta dist/Cortada.apk a partir de dist/cortada.html
set -e; cd "$(dirname "$0")"; unset JAVA_TOOL_OPTIONS
J=/usr/lib/android-sdk/platforms/android-23/android.jar; T=android/tmp; rm -rf $T; mkdir -p $T/assets $T/cls
cp dist/cortada.html $T/assets/
[ -f android/chave.jks ] || keytool -genkeypair -keystore android/chave.jks -storepass cortada-teste -alias jogo -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Cortada" 2>/dev/null
javac -source 8 -target 8 -nowarn -bootclasspath $J -d $T/cls $(find android/src -name '*.java') 2>&1 | grep -v -i warning || true
(cd $T/cls && dalvik-exchange --dex --output=../classes.dex .)
aapt package -f -M android/AndroidManifest.xml -S android/res -A $T/assets -I $J -F $T/a.apk
(cd $T && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 $T/a.apk $T/b.apk
apksigner sign --ks android/chave.jks --ks-pass pass:cortada-teste --min-sdk-version 23 --out dist/Cortada.apk $T/b.apk
rm -rf $T; apksigner verify --verbose --min-sdk-version 23 dist/Cortada.apk | head -5; aapt dump badging dist/Cortada.apk | grep -E 'package|sdk|target|launch'; ls -la dist
