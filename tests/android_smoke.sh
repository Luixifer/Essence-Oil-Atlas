#!/usr/bin/env bash
# Run only against the isolated CI emulator, never a user's connected phone.
set -euo pipefail
out=build/android-smoke
pkg=com.lusanstudios.essenceoilatlas
mkdir -p "$out"
serial="$(adb devices | awk '/^emulator-[0-9]+[[:space:]]+device$/{print $1}')"
if [[ ! "$serial" =~ ^emulator-[0-9]+$ ]]; then
  echo 'Expected exactly one connected Android emulator; refusing to run.' >&2
  exit 1
fi
export ANDROID_SERIAL="$serial"
diagnostics(){
  adb logcat -d -t 2000 > "$out/logcat.txt" 2>&1 || true
  adb shell dumpsys package "$pkg" > "$out/package.txt" 2>&1 || true
  adb shell getprop ro.build.version.sdk > "$out/android-api.txt" 2>&1 || true
  for image in 01-inicio-offline 02-ficha 03-coleccion-privada 04-recreacion 05-recuperacion-renderizador 06-registros-recuperados 07-portadores 08-monografia; do
    if adb shell run-as "$pkg" test -f "files/android-smoke/$image.png"; then
      adb exec-out run-as "$pkg" cat "files/android-smoke/$image.png" > "$out/$image.png" || true
    fi
  done
}
trap diagnostics EXIT
timeout 60 adb wait-for-device
test "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1
test "$(adb shell getprop ro.build.version.sdk | tr -d '\r')" = 35
adb shell input keyevent 82
adb install -r -t app/build/outputs/apk/debug/app-debug.apk
adb install -r -t app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
# The app is designed to work offline. Disable emulator connectivity after APK installation.
adb shell cmd connectivity airplane-mode enable
adb shell svc wifi disable
adb shell svc data disable
test "$(adb shell settings get global airplane_mode_on | tr -d '\r')" = 1
adb logcat -c
# 'am instrument' may report test failures with a zero shell exit code.
timeout 300 adb shell am instrument -w -r -e class "$pkg.AtlasSmokeTest" "$pkg.test/androidx.test.runner.AndroidJUnitRunner" | tee "$out/instrumentation.txt"
grep -Eq '^OK \(3 tests\)' "$out/instrumentation.txt"
! grep -Eq 'FAILURES!!!|INSTRUMENTATION_FAILED|INSTRUMENTATION_ABORTED' "$out/instrumentation.txt"
echo 'PASS: all three native Android smoke tests completed on API 35 with airplane mode enabled.'
