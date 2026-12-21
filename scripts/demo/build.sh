#!/usr/bin/env bash
# Builds the static copy of the site into ./demo for Netlify.
# Needs WordPress running at http://localhost:8890 (see README.md).
set -euo pipefail
cd "$(dirname "$0")/../.."
SITE="${DEMO_URL:-https://associacao-hokkaido.netlify.app}"
PORT=3100

cd web
rm -rf .next
STATIC_DEMO=1 NEXT_PUBLIC_SITE_URL="$SITE" npm run build >/dev/null
STATIC_DEMO=1 NEXT_PUBLIC_SITE_URL="$SITE" npx next start -p "$PORT" >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
for _ in $(seq 1 60); do curl -sf "http://localhost:$PORT" >/dev/null && break; sleep 1; done
cd ..

EXPORT_FROM="http://localhost:$PORT" node scripts/demo/export.mjs
echo "Static copy ready in ./demo. Rebuild web (npm run build) before using next start locally again."
