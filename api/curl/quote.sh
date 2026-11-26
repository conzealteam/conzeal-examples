#!/usr/bin/env bash
# Fee-inclusive quote for one swap. Open endpoint, no key. Valid for about 60 seconds (expiresAt).
#   ./quote.sh [chainId] [sendToken] [amount] [receiveToken] [receiveNetwork] [mode]
# mode: float (default) or private. Set CONZEAL_PARTNER_ID to include your partner fee in the quote.
set -euo pipefail
API="${CONZEAL_API:-https://conzeal.xyz}"
CHAIN="${1:-56}" SEND="${2:-USDT}" AMOUNT="${3:-250}" RECV="${4:-BTC}" RNET="${5:-BTC}" MODE="${6:-float}"

URL="$API/v1/quote?chainId=$CHAIN&sendToken=$SEND&receiveToken=$RECV&receiveNetwork=$RNET&amount=$AMOUNT&mode=$MODE"
if [ -n "${CONZEAL_PARTNER_ID:-}" ]; then URL="$URL&partner=$CONZEAL_PARTNER_ID"; fi

# No -f: an error answers JSON too, e.g. {"error":"BELOW_MINIMUM","message":"... Send at least 24.08 USDT"}.
curl -sS "$URL"
echo
