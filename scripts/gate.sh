#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export WRANGLER_SEND_METRICS=false
export BUILD_ID="${BUILD_ID:-$(git rev-parse --short HEAD)}"
npm test
npm run check
gitleaks dir . --redact --no-banner
npm run build
python3 scripts/workers.py dry-run
python3 scripts/restore-check.py
bash scripts/persistence.sh
node scripts/smoke.mjs
bash scripts/lite.sh
