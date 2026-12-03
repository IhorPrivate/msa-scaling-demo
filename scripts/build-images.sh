#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# Builds the four application images: scaleshop/<name>:dev
docker build -t scaleshop/catalog-service:dev -f catalog-service/Dockerfile .
docker build -t scaleshop/cart-service:dev    -f cart-service/Dockerfile .
docker build -t scaleshop/frontend:dev        frontend
docker build -t scaleshop/edge:dev            edge
echo "Images built:"
docker image ls --filter "reference=scaleshop/*:dev"
