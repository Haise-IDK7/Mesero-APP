#!/usr/bin/env bash
set -euo pipefail
bt=$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -name '35.*'|sort -V|tail -1)
jar="$ANDROID_HOME/platforms/android-35/android.jar"
mkdir -p out/classes
"$bt/aapt2" compile --dir res -o out/res.zip
"$bt/aapt2" link -I "$jar" -A assets --manifest AndroidManifest.xml -o out/base.apk out/res.zip
javac -encoding UTF-8 -source 8 -target 8 -classpath "$jar" -d out/classes Main.java
"$bt/d8" --lib "$jar" --min-api 26 --output out out/classes/co/andre/mesero/*.class
(cd out && zip -q base.apk classes.dex)
"$bt/zipalign" -f 4 out/base.apk out/aligned.apk
if [ ! -f test.jks ]; then
  keytool -genkeypair -keystore test.jks -alias mesero -storepass android -keypass android -keyalg RSA -validity 10000 -dname "CN=Mesero Android"
fi
"$bt/apksigner" sign --ks test.jks --ks-pass pass:android --out Mesero.apk out/aligned.apk
"$bt/apksigner" verify --verbose Mesero.apk
"$bt/aapt" dump badging Mesero.apk
unzip -t Mesero.apk
