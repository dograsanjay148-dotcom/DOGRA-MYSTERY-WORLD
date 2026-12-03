#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android"

echo "==> 1. Building production web bundle (Vite)..."
cd "$ROOT_DIR"
npm run build
node scripts/sync-android-assets.mjs

cd "$ANDROID_DIR"

if [ ! -f "keystore.properties" ] && [ -z "${DOGRA_KEYSTORE_PATH:-}" ]; then
  echo "==> No keystore.properties found. Generating upload keystore (dogra-release-upload.jks)..."
  read -rsp "Enter new keystore password (min 6 chars): " STORE_PASS
  echo ""
  keytool -genkeypair -v \
    -keystore "$ANDROID_DIR/dogra-release-upload.jks" \
    -alias dogra_mystery_key \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$STORE_PASS" -keypass "$STORE_PASS" \
    -dname "CN=SK DOGRA, OU=Games, O=DOGRA MYSTERY WORLD, L=India, C=IN"

  cat > "$ANDROID_DIR/keystore.properties" <<EOF
storeFile=dogra-release-upload.jks
storePassword=$STORE_PASS
keyAlias=dogra_mystery_key
keyPassword=$STORE_PASS
EOF
  echo "==> Created keystore.properties (keep this file and .jks safe!)."
fi

echo "==> 2. Building signed Play Store Android App Bundle (.AAB)..."
if [ -x "./gradlew" ]; then
  ./gradlew clean bundleRelease
else
  gradle clean bundleRelease
fi

echo "==> Done! Release AAB generated at:"
echo "    $ANDROID_DIR/app/build/outputs/bundle/release/app-release.aab"
