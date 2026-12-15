#!/bin/bash
set -eu
adb shell input keyevent 82
adb install Mesero.apk
adb logcat -c
adb shell am start -W -n co.andre.mesero/.Main
for i in {1..20}; do
  if adb logcat -d -s MeseroStartup:I | grep 'Service ready=true'; then
    echo 'Android 15 - Inicio, catálogo y puente local correctos'
    exit 0
  fi
  sleep 2
done
adb logcat -d -s MeseroStartup:I chromium:E AndroidRuntime:E
exit 1
