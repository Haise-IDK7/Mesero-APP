#!/bin/bash
set -eu
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
sudo chmod 666 /dev/kvm
image="system-images;android-35;google_apis;x86_64"
yes | sdkmanager --licenses >/dev/null || true
sdkmanager "$image" "emulator" >/dev/null
echo no | avdmanager create avd -n test -k "$image" --force
emulator -avd test -no-window -no-audio -no-snapshot -gpu swiftshader_indirect -no-boot-anim > /tmp/emulator.log 2>&1 &
trap 'adb emu kill || true; tail -20 /tmp/emulator.log' EXIT
adb wait-for-device
until adb shell getprop sys.boot_completed | grep -q 1; do sleep 3; done
adb shell input keyevent 82
adb install Mesero.apk
adb shell am start -W -n co.andre.mesero/.Main
sleep 7
adb shell uiautomator dump /sdcard/view.xml
adb pull /sdcard/view.xml view.xml
grep -q 'Nueva mesa' view.xml || { cat view.xml; adb logcat -d | grep -E 'chromium|FATAL EXCEPTION'; exit 1; }
echo 'Android 15 - Inicio correcto'
