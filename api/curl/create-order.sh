#!/usr/bin/env bash
# Create a swap order. THIS CREATES A REAL ORDER with a one-time deposit address.
# Nothing moves until someone sends funds to that address; an unpaid order simply expires at its deadline.
# This script stops after printing the order. Do not send funds unless you mean to swap.
#
# Needs: CONZEAL_API_KEY (partner key, keep it on your server), RECEIVE_ADDRESS (payout address on the receive
# network), REFUND_ADDRESS (EVM wallet you control on the send chain; required for token sends).
# Without --yes it only prints the request.
set -euo pipefail
API="${CONZEAL_API:-https://conzeal.xyz}"
: "${CONZEAL_API_KEY:?set CONZEAL_API_KEY}" "${RECEIVE_ADDRESS:?set RECEIVE_ADDRESS}" "${REFUND_ADDRESS:?set REFUND_ADDRESS}"

BODY=$(cat <<JSON
{
  "chainId": 56,
  "sendToken": "USDT",
  "amount": "250",
  "receiveToken": "BTC",
  "receiveNetwork": "BTC",
  "receiveAddress": "$RECEIVE_ADDRESS",
  "refundAddress": "$REFUND_ADDRESS",
  "mode": "float"
}
JSON
)

if [ "${1:-}" != "--yes" ]; then
  echo "Dry run. Would POST $API/v1/orders with:"
  echo "$BODY"
  echo "Run again with --yes to create the order."
  exit 0
fi

# Answers 201 with the order. Keep "manageToken": it is returned once and never again.
# Fields to show your user: id, deposit.address, deposit.expectedGross, deposit.deadline.
curl -sS -X POST "$API/v1/orders" \
  -H "x-api-key: $CONZEAL_API_KEY" \
  -H "content-type: application/json" \
  -d "$BODY"
echo
