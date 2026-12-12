#!/usr/bin/env bash
# Vercel has no Flutter: fetch the pinned SDK and get packages.
set -euo pipefail
FLUTTER_VERSION="3.50.3"
SDK="$PWD/.flutter-sdk"
command -v unzip >/dev/null || dnf install -y -q unzip xz which >/dev/null
if [ ! -x "$SDK/bin/flutter" ] || [ "$(git -C "$SDK" describe --tags 2>/dev/null)" != "$FLUTTER_VERSION" ]; then
  rm -rf "$SDK"
  git clone --depth 1 --branch "$FLUTTER_VERSION" https://github.com/flutter/flutter.git "$SDK"
fi
export PATH="$SDK/bin:$PATH"
flutter config --no-analytics --enable-web >/dev/null
flutter pub get
