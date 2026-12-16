#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
test_dir=$(mktemp -d)
pid=''
stop_worker() {
  if [[ -n "$pid" ]]; then
    kill "$pid" 2>/dev/null || true
    wait "$pid" || true
    pid=''
  fi
}
cleanup() {
  stop_worker
  rm -rf "$test_dir"
}
trap cleanup EXIT
wrangler=./node_modules/.bin/wrangler
options=(--config tests/wrangler.jsonc --local --persist-to "$test_dir")
export WRANGLER_SEND_METRICS=false
for attempt in 1 2; do
  "$wrangler" d1 migrations apply DB "${options[@]}"
  run_id=$(node -p 'crypto.randomUUID()')
  "$wrangler" dev --var "RUN_ID:$run_id" "${options[@]}" --ip 127.0.0.1 --port 8794 --inspector-port 0 > "$test_dir/server.log" 2>&1 &
  pid=$!
  url=http://127.0.0.1:8794
  for _ in {1..60}; do
    if [[ "$(curl --max-time 1 -fs "$url/ready")" == "$run_id" ]]; then break; fi
    kill -0 "$pid" || { cat "$test_dir/server.log"; exit 1; }
    sleep 1
  done
  kill -0 "$pid"
  [[ "$(curl --max-time 2 -fsS "$url/ready")" == "$run_id" ]]
  if [[ "$attempt" == 1 ]]; then
    curl -fsS -X POST "$url/fixture"
    curl -fsS -X POST "$url/fixture"
  fi
  result=$(curl -fsS "$url/fixture")
  echo "$result"
  [[ "$result" == '{"records":1,"checkpoint":"saved"}' ]]
  stop_worker
done
