"""Fee-inclusive quote for one swap. Open, no key. Valid for about 60 seconds.

    python3 quote.py [chainId] [sendToken] [amount] [receiveToken] [receiveNetwork] [float|private]

CONZEAL_PARTNER_ID=<your public partner id> includes your partner fee.
"""
import os
import sys
import urllib.parse

from conzeal import ConzealError, call

defaults = ["56", "USDT", "250", "BTC", "BTC", "float"]
args = sys.argv[1:] + defaults[len(sys.argv) - 1:]
chain_id, send_token, amount, receive_token, receive_network, mode = args[:6]

params = {
    "chainId": chain_id, "sendToken": send_token, "amount": amount,
    "receiveToken": receive_token, "receiveNetwork": receive_network, "mode": mode,
}
if os.environ.get("CONZEAL_PARTNER_ID"):
    params["partner"] = os.environ["CONZEAL_PARTNER_ID"]

try:
    r = call("/v1/quote?" + urllib.parse.urlencode(params))
except ConzealError as e:
    # e.g. 400 BELOW_MINIMUM: amount below the minimum. Send at least 24.08 USDT
    print(e, file=sys.stderr)
    sys.exit(1)

s = r["send"]["symbol"]
a = r["amounts"]
print(f"mode:          {r['mode']}")
print(f"you send:      {a['gross']} {s} on chain {r['chainId']}")
print(f"platform fee:  {a['platformFee']} {s} ({r['fees']['platformBps']} bps)")
print(f"partner fee:   {a['partnerFee']} {s} ({r['fees']['partnerBps']} bps)")
print(f"swapped (net): {a['net']} {s}")
print(f"recipient gets about {r['receive']['amount']} {r['receive']['symbol']} on {r['receive']['network']}")
print(f"minimum gross: {r['minimumGross']} {s}")
print(f"expires:       {r['expiresAt']}")
