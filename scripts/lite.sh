#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export WRANGLER_SEND_METRICS=false
state=$(mktemp -d)
pid=''
cleanup() {
  if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; wait "$pid" || true; fi
  rm -rf "$state"
}
trap cleanup EXIT
wrangler=./node_modules/.bin/wrangler
args=(--local --config tests/lite.jsonc --persist-to "$state")
"$wrangler" d1 migrations apply DB "${args[@]}" >"$state/migrations.log" || { cat "$state/migrations.log"; exit 1; }
run_id=$(node -p 'crypto.randomUUID()')
"$wrangler" dev "${args[@]}" --ip 127.0.0.1 --port 8789 --inspector-port 0 --var "RUN_ID:$run_id" >"$state/server.log" 2>&1 &
pid=$!
for _ in {1..80};do
  if [[ "$(curl -fs --max-time 1 http://localhost:8789/api/probe)" == "$run_id" ]];then
    if [[ "${1:-}" == "--serve" ]];then echo 'http://localhost:8789/lite'; wait "$pid"; else node scripts/lite.mjs || { tail -25 "$state/server.log"; exit 1; }; fi
    exit 0
  fi
  kill -0 "$pid" 2>/dev/null || break
  sleep 1
done
tail -20 "$state/server.log"
exit 1
