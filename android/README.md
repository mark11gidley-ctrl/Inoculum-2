# Cell Sandbox — Android app

A thin, fully-offline Android wrapper around the Cell Sandbox simulation. The entire app
(HTML, CSS, the bundled JavaScript engine and the WebGL2 renderer) is packaged as an
asset and shown in a hardware-accelerated `WebView`. It requests **no permissions** and
makes **no network calls** — everything runs on-device.

## What's here

```
android/
  app/src/main/
    assets/index.html          ← the built single-file app (from dist/cell-sandbox.html)
    java/com/cellsandbox/app/MainActivity.java   ← full-screen WebView host
    res/                        ← app name, dark theme, adaptive launcher icon
    AndroidManifest.xml         ← no INTERNET permission; hardware accelerated
  build.gradle, app/build.gradle, settings.gradle, gradle/   ← Gradle project + wrapper
```

- `applicationId`: `com.cellsandbox.app`
- `minSdk` 26 (Android 8.0), `targetSdk`/`compileSdk` 34

## Refreshing the bundled app

The asset is a copy of the web build. After changing anything under `src/`, regenerate it:

```bash
# from the repository root
npm install
npm run android:sync       # builds dist/cell-sandbox.html and copies it into assets/
```

## Building an APK

### Option A — GitHub Actions (no local tools)
Push to `master` (or any `claude/**` branch), or open the **Actions** tab and run the
**Android APK** workflow manually. It builds a debug APK on a runner and uploads it as the
`cell-sandbox-debug-apk` artifact — download, transfer to a phone, and install (you may
need to allow "install from unknown sources").

### Option B — Android Studio
1. Open the `android/` folder in Android Studio (it creates `local.properties` with your
   SDK path automatically).
2. Let it sync Gradle, then **Run** on a device/emulator, or **Build → Build APK(s)**.

### Option C — command line (with the Android SDK installed)
```bash
cd android
echo "sdk.dir=/path/to/Android/Sdk" > local.properties   # or set ANDROID_HOME
./gradlew assembleDebug
# → app/build/outputs/apk/debug/app-debug.apk
```

## Notes
- The debug APK is signed with the standard Android debug key and is fine for sideloading
  and testing. For Play Store distribution, configure a release `signingConfig` and run
  `./gradlew assembleRelease`.
- WebGL2 requires a reasonably current Android System WebView (Chrome/WebView ≥ 58, i.e.
  essentially any device on Android 8.0+). If the dish renders black, update the
  "Android System WebView" app from the Play Store.
