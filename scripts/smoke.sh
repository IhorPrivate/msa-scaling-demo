#!/usr/bin/env bash
set -euo pipefail

# End-to-end smoke test of the starter through the edge.
#   scripts/smoke.sh                       # Compose, http://localhost:8080
#   BASE_URL=http://localhost:8088 scripts/smoke.sh   # kind
BASE_URL="${BASE_URL:-http://localhost:8080}"
WAIT_SECONDS="${WAIT_SECONDS:-60}"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
HEADERS="$TMP/headers"
BODY="$TMP/body"
FAILED=0

pass() { echo "  ok    $1"; }
fail() { echo "  FAIL  $1"; [ -s "$BODY" ] && sed 's/^/        /' "$BODY" | head -c 600 && echo; FAILED=$((FAILED + 1)); }

# request <METHOD> <PATH> [JSON_BODY] -> prints the HTTP status, fills $HEADERS and $BODY
request() {
  local method="$1" path="$2" data="${3:-}"
  local args=(-sS -o "$BODY" -D "$HEADERS" -w '%{http_code}' -X "$method" --max-time 30)
  [ -n "$data" ] && args+=(-H 'Content-Type: application/json' -d "$data")
  : > "$BODY"; : > "$HEADERS"
  curl "${args[@]}" "$BASE_URL$path" 2>/dev/null || true
}

# expect <NAME> <EXPECTED_STATUS> <ACTUAL_STATUS> [BODY_PATTERN]
expect() {
  local name="$1" expected="$2" actual="$3" pattern="${4:-}"
  if [ "$actual" != "$expected" ]; then fail "$name: HTTP $actual, expected $expected"; return; fi
  if [ -n "$pattern" ] && ! grep -Eq "$pattern" "$BODY"; then fail "$name: body does not match /$pattern/"; return; fi
  pass "$name"
}

# expect_served_by <NAME> <SERVICE>
expect_served_by() {
  if grep -iEq "^x-served-by: *$2@.+" "$HEADERS"; then pass "$1: X-Served-By present"; else fail "$1: no X-Served-By: $2@<hostname>"; fi
}

new_uuid() {
  if [ -r /proc/sys/kernel/random/uuid ]; then cat /proc/sys/kernel/random/uuid
  elif command -v uuidgen >/dev/null; then uuidgen | tr 'A-Z' 'a-z'
  else printf 'smoke-%s-%s' "$(date +%s)" "$RANDOM"; fi
}

echo "Smoke test: $BASE_URL"

echo "Waiting for the stack (up to ${WAIT_SECONDS}s)..."
deadline=$((SECONDS + WAIT_SECONDS))
until [ "$(request GET /api/catalog/products)" = 200 ] && [ "$(request GET /api/cart/instance)" = 200 ]; do
  if [ "$SECONDS" -ge "$deadline" ]; then echo "  FAIL  stack is not ready at $BASE_URL"; exit 1; fi
  sleep 2
done

echo "Frontend"
expect "GET /" 200 "$(request GET /)" '<div id="root"'

echo "Catalog"
status="$(request GET /api/catalog/products)"
expect "list products" 200 "$status" '"sku" *:'
expect_served_by "list products" catalog-service
# id of the first product in the list
PRODUCT_ID="$(grep -oE '"id" *: *[0-9]+' "$BODY" | head -n 1 | grep -oE '[0-9]+' || true)"
PRODUCT_ID="${PRODUCT_ID:-1}"

expect "get product $PRODUCT_ID" 200 "$(request GET "/api/catalog/products/$PRODUCT_ID")" '"price" *:'
expect "get unknown product" 404 "$(request GET /api/catalog/products/999999)"
expect "quote" 200 "$(request GET "/api/catalog/products/$PRODUCT_ID/quote?iterations=50000")" '"quotedPrice" *:'
expect_served_by "quote" catalog-service
expect "catalog instance" 200 "$(request GET /api/catalog/instance)" '"service" *: *"catalog-service"'

echo "Cart"
CART_ID="$(new_uuid)"
expect "cart instance" 200 "$(request GET /api/cart/instance)" '"service" *: *"cart-service"'
expect_served_by "cart instance" cart-service
expect "add item" 200 "$(request POST "/api/cart/carts/$CART_ID/items" "{\"productId\":$PRODUCT_ID,\"quantity\":2}")" "\"productId\" *: *$PRODUCT_ID[,}]"
expect_served_by "add item" cart-service
expect "get cart" 200 "$(request GET "/api/cart/carts/$CART_ID")" '"quantity" *: *2[,}]'
expect "remove item" 200 "$(request DELETE "/api/cart/carts/$CART_ID/items/$PRODUCT_ID")" '"items" *: *\[ *\]'
expect "delete cart" 204 "$(request DELETE "/api/cart/carts/$CART_ID")"

if [ "$FAILED" -gt 0 ]; then
  echo "FAILED: $FAILED check(s)"
  exit 1
fi
echo "All checks passed"
