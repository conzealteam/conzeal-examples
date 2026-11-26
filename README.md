# CONZEAL examples

**One transfer in, any asset out.** A fresh deposit address for every order, a private route when you choose it,
and no wallet connection ever.

CONZEAL swaps from Ethereum, Base, BNB Chain and Robinhood Chain into hundreds of assets on their own networks.
This repository holds copy-paste examples for builders who want to offer it: a no-code swap widget and the public API.

- Site: https://conzeal.xyz
- API reference: https://conzeal.xyz/docs
- Developers: https://conzeal.xyz/developers
- Widget builder: https://conzeal.xyz/widget
- Public numbers: https://conzeal.xyz/proof
- X: [@conzealai](https://x.com/conzealai)

## What is in here

| Folder | What |
| --- | --- |
| [`widget/`](widget/) | The swap widget as one iframe: plain HTML, React, Next.js and a WordPress block. With your referral wallet, a default receive asset and your accent colour. |
| [`api/`](api/) | Runnable examples in curl, Node (no dependencies) and Python (standard library): networks and currencies, quotes, creating a swap order, order status. |
| [`scripts/check.mjs`](scripts/check.mjs) | Runs the read-only examples against the live API and fails if a response shape changes. |

```bash
node scripts/check.mjs     # Node 18+, curl and python3
```

## Fees

- **0.40%** of the amount sent, taken on chain when the deposit is forwarded. Nothing is charged on an order that is
  never paid.
- **Partners** with an API key can add their own fee (0 to 3.00%) on top. It is paid on chain to the partner's
  wallet in the same transaction. Ask for a key at partners@conzeal.xyz.
- **Referrers** get 25% of the CONZEAL fee on swaps made through their link or widget; the user pays the same
  0.40%. A plain wallet address works as a referral without registering. Details and exceptions:
  https://conzeal.xyz/docs.

## Send chains

| Chain | chainId |
| --- | --- |
| Ethereum | 1 |
| Base | 8453 |
| BNB Chain | 56 |
| Robinhood Chain | 4663 |

Take symbols and network codes from `GET /v1/currencies` instead of hard-coding them. Swaps run in two modes:
Float, and Private mode, which breaks the public link between sender and recipient. Multisend and Collect are
coming soon.

## What this is not

- Not the source code of the CONZEAL app or service. These are client examples only.
- Not where the contracts live. The contract addresses the service uses on each chain come from the API itself:
  `GET https://conzeal.xyz/v1/networks` (`router`, `forwarderFactory`).
- The CONZEAL token is not live yet. The contract address will be posted first by [@conzealai](https://x.com/conzealai). See [SECURITY.md](SECURITY.md).

## Support

support@conzeal.xyz, or [@conzealai](https://x.com/conzealai). Security reports: see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
