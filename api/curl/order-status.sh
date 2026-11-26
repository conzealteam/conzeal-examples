#!/usr/bin/env bash
# Read an order. Open endpoint.
#   ./order-status.sh <orderId>
# Without a credential you get the status view ("redacted": true: no payout, refund or relay addresses).
# With CONZEAL_ORDER_TOKEN (the order's manageToken) or CONZEAL_API_KEY (the partner that created it) you get the
# full view. Poll every 8 seconds or slower and stop when "terminal" is true.
set -euo pipefail
API="${CONZEAL_API:-https://conzeal.xyz}"
ID="${1:?usage: order-status.sh <orderId>}"

HDR=()
if [ -n "${CONZEAL_ORDER_TOKEN:-}" ]; then HDR=(-H "x-order-token: $CONZEAL_ORDER_TOKEN")
elif [ -n "${CONZEAL_API_KEY:-}" ]; then HDR=(-H "x-api-key: $CONZEAL_API_KEY"); fi

# An unknown id answers 404 {"error":"NOT_FOUND","message":"order not found"}.
curl -sS "${HDR[@]}" "$API/v1/orders/$ID"
echo
