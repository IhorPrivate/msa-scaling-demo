#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# Runs load/quote.js with k6 in Docker against the Compose stack.
#   RATE=50 DURATION=30s scripts/load-compose.sh
# Extra arguments go to "k6 run", e.g.: scripts/load-compose.sh --out csv=/scripts/out.csv
# Joins the Compose network (works on Docker Desktop too) and calls the edge by its service name.
docker run --rm -i --network "${NETWORK:-scaleshop_default}" \
  -e BASE_URL="${BASE_URL:-http://edge}" \
  -e RATE="${RATE:-20}" \
  -e DURATION="${DURATION:-60s}" \
  -e ITERATIONS="${ITERATIONS:-200000}" \
  -v "$ROOT/load:/scripts" \
  grafana/k6 run "$@" /scripts/quote.js
