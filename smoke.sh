#!/bin/bash
set -eu
adb shell input keyevent 82
adb install Mesero.apk
adb shell am start -W -n co.andre.mesero/.Main
sleep 7
adb shell uiautomator dump /sdcard/view.xml
adb pull /sdcard/view.xml view.xml
grep -q 'Nueva mesa' view.xml || { cat view.xml; adb logcat -d | grep -E 'chromium|FATAL EXCEPTION'; exit 1; }
echo 'Android 15 - Inicio correcto'
