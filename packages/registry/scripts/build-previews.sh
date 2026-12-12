#!/usr/bin/env bash
# Builds the live previews the docs pages embed, into public/preview:
#   web/     the @miz/react stories (static Storybook build, used only inside the docs)
#   mobile/  the Flutter widgets (Widgetbook web build, served under /preview/mobile/)
# On Vercel, the install step fetches the Flutter SDK (packages/flutter/widgetbook/scripts/vercel-install.sh).
# Locally, Flutter is optional: without it the Mobile tabs show "preview not built".
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$(cd ../.. && pwd)"
WB="$ROOT/packages/flutter/widgetbook"

rm -rf public/preview
mkdir -p public/preview

echo "› web previews (@miz/react)"
pnpm --dir "$ROOT" --filter @miz/react build-storybook --quiet
cp -R "$ROOT/packages/react/storybook-static" public/preview/web

FLUTTER="$(command -v flutter || true)"
for candidate in "$WB/.flutter-sdk/bin/flutter" /opt/flutter-sdk/flutter/bin/flutter; do
  if [ -z "$FLUTTER" ] && [ -x "$candidate" ]; then FLUTTER="$candidate"; fi
done

if [ -n "$FLUTTER" ]; then
  echo "› mobile previews (Flutter)"
  (cd "$WB" && "$FLUTTER" pub get >/dev/null && "$FLUTTER" build web --release --base-href /preview/mobile/)
  cp -R "$WB/build/web" public/preview/mobile
elif [ -n "${VERCEL:-}" ]; then
  echo "Flutter SDK not found: the install step should have fetched it." >&2
  exit 1
else
  echo "› Flutter not installed: skipping mobile previews"
fi
