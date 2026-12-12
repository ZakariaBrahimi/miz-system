#!/usr/bin/env bash
set -euo pipefail
export PATH="$PWD/.flutter-sdk/bin:$PATH"
flutter build web --release --base-href /
