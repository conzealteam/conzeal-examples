"""List send chains, the tokens sendable on one chain, and the payout targets. Open, no key.

    python3 networks.py [chainId]
"""
import sys

from conzeal import call

chain_id = int(sys.argv[1]) if len(sys.argv) > 1 else 56

net = call("/v1/networks")
print(f"platform fee: {net['platformFeeBps']} bps   modes: {', '.join(net['modes'])}")
for n in net["networks"]:
    print(f"  {n['chainId']}\t{n['name']}\tnetwork={n['network']}\tconfirmations={n['confirmations']}")

one = call(f"/v1/currencies?chainId={chain_id}")
print(f"\nsendable on {one['chainId']}: {', '.join(t['symbol'] for t in one['send'])}")

everything = call("/v1/currencies")
receive = everything["receive"]
print(f"payout targets: {len(receive)} (e.g. {', '.join(r['symbol'] + ':' + r['network'] for r in receive[:5])})")
