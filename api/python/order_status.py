"""Read an order, optionally until it ends. Open endpoint.

    python3 order_status.py <orderId> [--watch]

No credential: the status view ("redacted": true). With CONZEAL_ORDER_TOKEN (the order's manageToken) or
CONZEAL_API_KEY (the partner that created it): the full view with payout and refund addresses.
"""
import datetime
import os
import sys
import time
import urllib.parse

from conzeal import ConzealError, call

if len(sys.argv) < 2 or sys.argv[1].startswith("--"):
    sys.exit("usage: python3 order_status.py <orderId> [--watch]")
order_id = sys.argv[1]
watch = "--watch" in sys.argv

headers = {}
if os.environ.get("CONZEAL_ORDER_TOKEN"):
    headers["x-order-token"] = os.environ["CONZEAL_ORDER_TOKEN"]
elif os.environ.get("CONZEAL_API_KEY"):
    headers["x-api-key"] = os.environ["CONZEAL_API_KEY"]

try:
    while True:
        o = call("/v1/orders/" + urllib.parse.quote(order_id, safe=""), headers=headers)
        view = "status" if o.get("redacted") else "full"
        now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
        print(f"{now}  state={o['state']}  terminal={o['terminal']}  view={view}")
        if not watch or o["terminal"]:
            break
        time.sleep(8)  # 8 s is what the site itself uses
except ConzealError as e:
    # Unknown id: 404 NOT_FOUND: order not found
    print(e, file=sys.stderr)
    sys.exit(1)
