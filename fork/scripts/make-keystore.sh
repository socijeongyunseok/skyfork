#!/usr/bin/env bash
# Create the private release keystore OUTSIDE the repository.
# keytool prompts for the passwords; nothing is written to the repo or argv.
#
#   fork/scripts/make-keystore.sh [path]   (default: ~/.skyfork/release.jks)
#
# Back the file and passwords up somewhere safe. Android only installs an
# update over an existing install when it is signed with the SAME key.
set -euo pipefail
KS="${1:-$HOME/.skyfork/release.jks}"
if [[ -e "$KS" ]]; then
  echo "$KS already exists; not overwriting." >&2
  exit 1
fi
mkdir -p "$(dirname "$KS")"
chmod 700 "$(dirname "$KS")"
keytool -genkeypair -v \
  -keystore "$KS" -storetype PKCS12 \
  -alias skyfork -keyalg RSA -keysize 4096 -validity 10000 \
  -dname "CN=Skyfork personal build"
chmod 600 "$KS"
echo
echo "Keystore: $KS"
echo "For GitHub Actions, store it as a secret:  base64 -w0 \"$KS\""
