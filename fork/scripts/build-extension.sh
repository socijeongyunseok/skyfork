#!/usr/bin/env bash
# Lint, test and package the Firefox extension.
#
#   fork/scripts/build-extension.sh          -> fork/out/extension/*.zip (unsigned)
#   fork/scripts/build-extension.sh --sign   -> signed .xpi via AMO "unlisted"
#
# Signing needs your own AMO API credentials (never commit them):
#   WEB_EXT_API_KEY, WEB_EXT_API_SECRET  from https://addons.mozilla.org/developers/addon/api/key/
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
EXT="$ROOT/fork/firefox-extension"
OUT="$ROOT/fork/out/extension"
WEBEXT="npx --yes web-ext@8"

node --test "$EXT"/test/*.test.mjs
$WEBEXT lint --source-dir "$EXT" --ignore-files test
$WEBEXT build --source-dir "$EXT" --ignore-files test --artifacts-dir "$OUT" --overwrite-dest

if [[ "${1:-}" == "--sign" ]]; then
  : "${WEB_EXT_API_KEY:?}" "${WEB_EXT_API_SECRET:?}"
  $WEBEXT sign --source-dir "$EXT" --ignore-files test \
    --channel unlisted --artifacts-dir "$OUT"
fi
ls -la "$OUT"
