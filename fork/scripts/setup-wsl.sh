#!/usr/bin/env bash
# One-time build environment for WSL2 Ubuntu 24.04.
# Installs: JDK 17, Node 24 (via fnm), pnpm, Android command-line tools and
# the SDK packages the app compiles against. Gradle downloads the NDK/CMake
# versions React Native asks for on the first build.
set -euo pipefail

sudo apt-get update
sudo apt-get install -y openjdk-17-jdk-headless unzip curl git build-essential

# Node 24 + pnpm
if ! command -v fnm >/dev/null; then
  curl -fsSL https://fnm.vercel.app/install | bash -s -- --skip-shell
  export PATH="$HOME/.local/share/fnm:$PATH"
fi
eval "$(fnm env)"
fnm install 24 && fnm default 24
corepack enable || npm i -g pnpm@12

# Android SDK
ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
mkdir -p "$ANDROID_HOME/cmdline-tools"
if [[ ! -x "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" ]]; then
  TMP="$(mktemp -d)"
  # Check https://developer.android.com/studio#command-line-tools-only for the
  # current file name if this one has been superseded.
  curl -fL -o "$TMP/tools.zip" \
    https://dl.google.com/android/repository/commandlinetools-linux-13114758_latest.zip
  unzip -q "$TMP/tools.zip" -d "$TMP"
  mv "$TMP/cmdline-tools" "$ANDROID_HOME/cmdline-tools/latest"
fi
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
yes | sdkmanager --licenses >/dev/null
sdkmanager "platform-tools" "platforms;android-37" "build-tools;37.0.0"

cat <<EOF

Add to ~/.bashrc:
  export ANDROID_HOME=$ANDROID_HOME
  export PATH=\$ANDROID_HOME/cmdline-tools/latest/bin:\$ANDROID_HOME/platform-tools:\$PATH
  eval "\$(fnm env)"

The release build needs ~16 GB RAM for WSL. If it runs out of memory, add to
%UserProfile%\\.wslconfig:
  [wsl2]
  memory=16GB
  swap=16GB
then run 'wsl --shutdown' from Windows.
EOF
