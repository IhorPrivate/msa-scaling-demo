#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# Stops the Compose stack and removes its volumes (the database is created again on the next start).
docker compose down -v --remove-orphans
