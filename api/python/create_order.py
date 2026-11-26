"""Create a swap order. THIS CREATES A REAL ORDER with a one-time deposit address.

Nothing moves until someone sends funds there; an unpaid order expires at its deadline.
The script stops after printing the order. Do not send funds unless you mean to swap.

    CONZEAL_API_KEY=... RECEIVE_ADDRESS=... REFUND_ADDRESS=0x... python3 create_order.py [--yes]

CONZEAL_API_KEY: your partner key. Keep it on a server, never in a browser bundle.
RECEIVE_ADDRESS: payout address on the receive network (here BTC).
REFUND_ADDRESS:  EVM wallet you control on the send chain. Required for token sends.
Without --yes it prints the request and exits.
"""
import json
import os
import sys

from conzeal import ConzealError, call

key = os.environ.get("CONZEAL_API_KEY")
receive_address = os.environ.get("RECEIVE_ADDRESS")
refund_address = os.environ.get("REFUND_ADDRESS")
if not (key and receive_address and refund_address):
    sys.exit("set CONZEAL_API_KEY, RECEIVE_ADDRESS and REFUND_ADDRESS")

body = {
    "chainId": 56,
    "sendToken": "USDT",
    "amount": "250",
    "receiveToken": "BTC",
    "receiveNetwork": "BTC",
    "receiveAddress": receive_address,
    "refundAddress": refund_address,
    "mode": "float",
}

if "--yes" not in sys.argv:
    print("Dry run. Would POST /v1/orders with:\n" + json.dumps(body, indent=2))
    print("Run again with --yes to create the order.")
    sys.exit(0)

try:
    o = call("/v1/orders", method="POST", body=body, headers={"x-api-key": key})
except ConzealError as e:
    print(e, file=sys.stderr)
    sys.exit(1)

d = o["deposit"]
print(f"order id:     {o['id']}   (state {o['state']})")
print(f"send exactly: {d['expectedGross']} {o['send']['symbol']} on chain {o['chainId']}")
print(f"to:           {d['address']}")
print(f"before:       {d['deadline']}")
# manageToken is returned once. Store it like a password: it can manage the order. The id alone only tracks it.
print(f"manageToken:  store it now, it is not shown again ({len(o['manageToken'])} chars)")
print("Stopped here. No funds were sent.")
