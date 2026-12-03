#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# Creates the kind cluster "scaleshop" (if absent), loads the images and deploys k8s/base.
CLUSTER=scaleshop
NS=scaleshop
IMAGES=(catalog-service cart-service frontend edge)

for tool in docker kind kubectl; do
  command -v "$tool" >/dev/null || { echo "ERROR: $tool is not installed" >&2; exit 1; }
done

EXISTED=false
if kind get clusters 2>/dev/null | grep -qx "$CLUSTER"; then
  echo "kind cluster '$CLUSTER' already exists"
  EXISTED=true
else
  kind create cluster --name "$CLUSTER" --config kind/cluster.yaml
fi
kubectl config use-context "kind-$CLUSTER" >/dev/null

scripts/build-images.sh
for image in "${IMAGES[@]}"; do
  kind load docker-image "scaleshop/$image:dev" --name "$CLUSTER"
done

# Namespace first: the ConfigMaps below live in it.
kubectl apply -f k8s/base/namespace.yaml
kubectl -n "$NS" create configmap postgres-init --from-file=init.sql=infra/postgres/init.sql \
  --dry-run=client -o yaml | kubectl apply -f -
kubectl -n "$NS" create configmap k6-script --from-file=quote.js=load/quote.js \
  --dry-run=client -o yaml | kubectl apply -f -

kubectl apply -k k8s/base

# Pick up freshly loaded :dev images when the cluster already existed.
if [ "$EXISTED" = true ]; then
  kubectl -n "$NS" rollout restart deployment "${IMAGES[@]}" >/dev/null
fi

for deployment in postgres "${IMAGES[@]}"; do
  kubectl -n "$NS" rollout status "deployment/$deployment" --timeout=300s
done

kubectl -n "$NS" get pods -o wide
echo "ScaleShop: http://localhost:8088"
