#!/usr/bin/env bash
# Build a signed, standalone Android release APK of the fork.
#
# Required environment (never commit these):
#   FORK_KEYSTORE        path to the release keystore (.jks), outside the repo
#   FORK_KEYSTORE_PASS   keystore password
#   FORK_KEY_ALIAS       key alias               (default: skyfork)
#   FORK_KEY_PASS        key password            (default: FORK_KEYSTORE_PASS)
# Optional:
#   FORK_APP_NAME, FORK_ANDROID_PACKAGE   see fork/app-config.js
#   FORK_SKIP_INSTALL=1                   skip `pnpm install`
#
# Output: fork/out/apk/skyfork-<version>-<gitsha>.apk
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

: "${FORK_KEYSTORE:?set FORK_KEYSTORE to your release keystore path}"
: "${FORK_KEYSTORE_PASS:?set FORK_KEYSTORE_PASS}"
FORK_KEY_ALIAS="${FORK_KEY_ALIAS:-skyfork}"
FORK_KEY_PASS="${FORK_KEY_PASS:-$FORK_KEYSTORE_PASS}"
export FORK_KEYSTORE_PASS FORK_KEY_PASS
: "${ANDROID_HOME:=${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
export ANDROID_HOME

case "$(realpath "$FORK_KEYSTORE")" in
  "$ROOT"/*) echo "Refusing: keystore must live outside the repository." >&2; exit 1 ;;
esac

# Bluesky's telemetry/error services must stay off in fork builds.
unset EXPO_PUBLIC_SENTRY_DSN SENTRY_AUTH_TOKEN EXPO_PUBLIC_FORK_ENABLE_METRICS
export EXPO_PUBLIC_ENV=production
export EXPO_PUBLIC_RELEASE_VERSION="$(node -p "require('./package.json').version")"
export EXPO_PUBLIC_BUNDLE_IDENTIFIER="$(git rev-parse --short HEAD)"
export EXPO_PUBLIC_BUNDLE_DATE="$(date -u +%y%m%d%H)"
export EXPO_NO_TELEMETRY=1
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=8192}"


restore_assets() { git checkout -- assets/illustrations 2>/dev/null || true; }
trap restore_assets EXIT

if [[ "${FORK_SKIP_INSTALL:-0}" != 1 ]]; then
  pnpm install --frozen-lockfile
fi
pnpm intl:compile

# Commissioned artwork is not licensed to forks (ASSETS.md §1): swap in the
# fork's own illustrations for the build only; restored on exit.
cp fork/assets/illustrations/*.webp assets/illustrations/

npx expo prebuild --platform android --clean --no-install

(
  cd android
  ./gradlew --no-daemon assembleRelease
)

BUILD_TOOLS="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
UNSIGNED="android/app/build/outputs/apk/release/app-release.apk"
OUT_DIR="$ROOT/fork/out/apk"
mkdir -p "$OUT_DIR"
OUT="$OUT_DIR/skyfork-${EXPO_PUBLIC_RELEASE_VERSION}-${EXPO_PUBLIC_BUNDLE_IDENTIFIER}.apk"

# The Gradle release build is signed with the template's debug key; re-sign
# it with the private release key. Passwords go through env, not argv.
"$BUILD_TOOLS/zipalign" -f -p 4 "$UNSIGNED" "$OUT.aligned"
"$BUILD_TOOLS/apksigner" sign \
  --ks "$FORK_KEYSTORE" \
  --ks-key-alias "$FORK_KEY_ALIAS" \
  --ks-pass env:FORK_KEYSTORE_PASS \
  --key-pass env:FORK_KEY_PASS \
  --out "$OUT" "$OUT.aligned"
rm -f "$OUT.aligned" "$OUT.idsig"
"$BUILD_TOOLS/apksigner" verify --print-certs "$OUT" | head -3
"$BUILD_TOOLS/aapt2" dump badging "$OUT" | grep -E "^package:|application-label:" || true

echo "APK: $OUT"
