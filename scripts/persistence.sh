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
mkdir "$test_dir/migrations"
node --input-type=module - "$test_dir" "$PWD" <<'JS'
import fs from 'node:fs'
const [directory, root] = process.argv.slice(2)
const config = JSON.parse(fs.readFileSync('tests/wrangler.jsonc', 'utf8'))
config.main = root + '/tests/pilot.ts'
config.d1_databases[0].migrations_dir = directory + '/migrations'
fs.writeFileSync(directory + '/wrangler.json', JSON.stringify(config))
JS
options=(--config "$test_dir/wrangler.json" --local --persist-to "$test_dir/state")
export WRANGLER_SEND_METRICS=false
port=${PERSISTENCE_PORT:-8796}
url="http://127.0.0.1:$port"
start_worker() {
  run_id=$(node -p 'crypto.randomUUID()')
  "$wrangler" dev --var "RUN_ID:$run_id" --var "EXPECT_UPGRADE:$1" "${options[@]}" --ip 127.0.0.1 --port "$port" --inspector-port 0 > "$test_dir/server.log" 2>&1 &
  pid=$!
  for _ in {1..60}; do
    # Liveness is separate from schema readiness so a closed install is testable.
    if [[ "$(curl --max-time 1 -fs "$url/live")" == "$run_id" ]]; then return; fi
    kill -0 "$pid" || { cat "$test_dir/server.log"; return 1; }
    sleep 1
  done
  cat "$test_dir/server.log"
  return 1
}
expect_closed() {
  [[ "$(curl --max-time 2 -s -o /dev/null -w '%{http_code}' "$url/ready")" == 503 ]]
  [[ "$(curl --max-time 2 -s -o /dev/null -w '%{http_code}' -X POST "$url/fixture")" == 503 ]]
}
expect_saved() {
  [[ "$(curl --max-time 2 -fsS "$url/ready")" == "$run_id" ]]
  result=$(curl --max-time 2 -fsS "$url/fixture")
  echo "$result"
  [[ "$result" == '{"records":1,"checkpoint":"saved"}' ]]
}
start_worker 0
expect_closed
stop_worker
echo 'Fresh instance refuses readiness without schema'
cp migrations/*.sql "$test_dir/migrations/"
"$wrangler" d1 migrations apply DB "${options[@]}"
start_worker 0
curl --max-time 2 -fsS -X POST "$url/fixture"
curl --max-time 2 -fsS -X POST "$url/fixture"
expect_saved
stop_worker
cp tests/fixtures/migrations/broken/*.sql "$test_dir/migrations/"
if "$wrangler" d1 migrations apply DB "${options[@]}" > "$test_dir/migration.log" 2>&1; then
  echo 'Expected broken migration to fail'
  exit 1
fi
start_worker 1
expect_closed
stop_worker
echo 'Failed upgrade refuses readiness and writes'
cp tests/fixtures/migrations/repaired/*.sql "$test_dir/migrations/"
"$wrangler" d1 migrations apply DB "${options[@]}"
start_worker 1
expect_saved
stop_worker
"$wrangler" d1 migrations apply DB "${options[@]}"
start_worker 1
expect_saved
stop_worker
echo 'Upgrade recovery, restart and migration replay preserve synthetic data'
cp tests/fixtures/accounts/*.sql "$test_dir/migrations/"
"$wrangler" d1 migrations apply DB "${options[@]}"
start_worker 1
node tests/fixtures/accounts/check.mjs "$url" "$run_id" write
stop_worker
start_worker 1
node tests/fixtures/accounts/check.mjs "$url" "$run_id" read
stop_worker
start_worker 1
node tests/fixtures/accounts/budget.mjs "$url" "$run_id" write
node tests/fixtures/accounts/coach.mjs "$url" "$run_id" write
stop_worker
start_worker 1
node tests/fixtures/accounts/budget.mjs "$url" "$run_id" read
node tests/fixtures/accounts/coach.mjs "$url" "$run_id" read
stop_worker
