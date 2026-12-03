# DOGRA MYSTERY WORLD — Android Studio & Google Play Store Release Guide

- **Package Name (`applicationId`)**: `com.sandogra.mysteryworld`
- **App Title**: `DOGRA MYSTERY WORLD`
- **Tagline**: `Every Level, A New Mystery!`
- **Developer Branding**: `SK DOGRA`
- **Target SDK**: Android 15 (API 35) · **Min SDK**: Android 7.0 (API 24)

## Project Structure

- `app/src/main/java/com/sandogra/mysteryworld/MainActivity.kt` — Hardware-accelerated Three.js WebGL host using `WebViewAssetLoader` (zero-CORS offline asset serving), Android 12+ `SplashScreen`, edge-to-edge immersive mode, hardware back navigation, and `DograAndroidBridge` (`vibrate`, `setKeepScreenOn`, `onGameReady`).
- `app/src/main/assets/www/` — Bundled production build of the 3D game (including all textures, world art, and code).
- `app/src/main/res/mipmap-*` & `drawable-nodpi/splash_emblem.png` — Adaptive app icons and splash emblem.
- `play-store-assets/` — High-res `app_icon_512.png` (512×512) and `feature_graphic_1024x500.png` (1024×500) ready for Google Play Console.

## Building the Signed Play Store `.AAB`

> Note: Building an `.AAB` requires **JDK 17** and **Android SDK (API 35)** (included with Android Studio).

1. Sync the latest web game bundle into Android assets:
   ```bash
   npm run android:sync
   ```
2. Open the `android/` folder in **Android Studio**, OR run from terminal:
   ```bash
   chmod +x android/build-release-aab.sh
   ./android/build-release-aab.sh
   ```
   This script prompts to generate `dogra-release-upload.jks` + `keystore.properties` (if not present) and runs `./gradlew clean bundleRelease` (or `gradle clean bundleRelease`).
3. Upload the generated bundle at:
   `android/app/build/outputs/bundle/release/app-release.aab`
   directly to **Google Play Console → Production / Internal Testing**.
