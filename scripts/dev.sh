#!/usr/bin/env bash
# Starts the whole stack locally: Postgres :54329, submit API :8787, dashboard :3100, marketing site :5173.
# Ctrl+C stops everything.
set -euo pipefail
cd "$(dirname "$0")/.."
pids=()
cleanup() { for p in "${pids[@]:-}"; do kill "$p" 2>/dev/null || true; done; }
trap cleanup EXIT INT TERM

npm run db:dev & pids+=($!)
until grep -q . <(curl -s localhost:54329 2>&1 || true) 2>/dev/null || nc -z localhost 54329 2>/dev/null; do sleep 1; done
sleep 2
DEV_RATE_LIMIT="${DEV_RATE_LIMIT:-on}" npm run dev:api & pids+=($!)
PORT=3100 npm run dev -w @formpilot/dashboard & pids+=($!)
npm run dev -w @formpilot/marketing -- --port 5173 & pids+=($!)
echo; echo "  site       http://localhost:5173"; echo "  dashboard  http://localhost:3100"; echo "  api        http://localhost:8787"; echo
wait
