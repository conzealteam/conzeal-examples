#!/usr/bin/env bash
# List the send chains, then the tokens you can send on one chain and every payout target.
# Open endpoints, no key. Needs curl.
set -euo pipefail
API="${CONZEAL_API:-https://conzeal.xyz}"
CHAIN="${1:-56}"

echo "# GET /v1/networks"
curl -fsS "$API/v1/networks"
echo
echo "# GET /v1/currencies?chainId=$CHAIN   -> { chainId, send: [...] }"
curl -fsS "$API/v1/currencies?chainId=$CHAIN"
echo
echo "# GET /v1/currencies   -> { send: { \"1\": [...], \"56\": [...], ... }, receive: [...] }"
ALL=$(curl -fsS "$API/v1/currencies")
echo "${ALL:0:600} ... (${#ALL} bytes)"
