# API examples

Base URL: `https://conzeal.xyz` (every path starts with `/v1`). JSON over HTTPS. Full reference: https://conzeal.xyz/docs.

| Task | Endpoint | Key | curl | Node | Python |
| --- | --- | --- | --- | --- | --- |
| Networks and currencies | `GET /v1/networks`, `GET /v1/currencies` | no | [networks.sh](curl/networks.sh) | [networks.mjs](node/networks.mjs) | [networks.py](python/networks.py) |
| Quote | `GET /v1/quote` | no (`partner=<id>` adds your fee) | [quote.sh](curl/quote.sh) | [quote.mjs](node/quote.mjs) | [quote.py](python/quote.py) |
| Create a swap order | `POST /v1/orders` | **yes**, `x-api-key` | [create-order.sh](curl/create-order.sh) | [create-order.mjs](node/create-order.mjs) | [create_order.py](python/create_order.py) |
| Order status | `GET /v1/orders/:id` | no (token or key gives the full view) | [order-status.sh](curl/order-status.sh) | [order-status.mjs](node/order-status.mjs) | [order_status.py](python/order_status.py) |

Node needs version 18 or later (built-in `fetch`). Python needs 3.8 or later. No packages to install.

## Environment

| Variable | Used by | Meaning |
| --- | --- | --- |
| `CONZEAL_API` | all | Base URL, default `https://conzeal.xyz` |
| `CONZEAL_PARTNER_ID` | quote | Your public partner id, so the quote includes your partner fee |
| `CONZEAL_API_KEY` | create, status | Your partner key (`YOUR_PARTNER_KEY`). Server side only, never in a browser or app bundle |
| `CONZEAL_ORDER_TOKEN` | status | The order's `manageToken`, for the full view |
| `RECEIVE_ADDRESS`, `REFUND_ADDRESS` | create | Payout address on the receive network; EVM refund wallet you control on the send chain |

Keep keys in a local `.env` (ignored by git here) or your secret store.

## Flow

1. **Quote** `GET /v1/quote?chainId=56&sendToken=USDT&receiveToken=BTC&receiveNetwork=BTC&amount=250`.
   `amounts` splits the gross into `platformFee`, `partnerFee` and `net`; `receive.amount` is what the recipient
   gets; `minimumGross` is the smallest amount accepted; `expiresAt` is about 60 seconds out.
2. **Create** `POST /v1/orders` with the same fields plus `receiveAddress` (and `receiveTag` when the target has
   `hasTag: true`) and `refundAddress`. The answer (201) has `id`, `deposit.address`, `deposit.expectedGross`,
   `deposit.deadline` and `manageToken`.
   - **This is a real order.** The examples print the deposit address and deadline and stop. Nothing moves until
     funds are sent to that address; an unpaid order just expires.
   - `manageToken` is returned once. Store it like a password; the order id alone only lets people track the order.
   - `refundAddress` is required for token sends (`autoRefundTokens` is `false` in `/v1/networks`).
3. **Send** exactly `deposit.expectedGross` of the send token to `deposit.address` before `deposit.deadline`.
4. **Track** `GET /v1/orders/:id` every 8 seconds or slower until `terminal` is `true`. Build on `state`:
   `awaiting_deposit`, `deposit_seen`, `swept`, `relaying`, `relayed` (native coin), `refunding`, `exchanging`,
   then one of `completed`, `refunded`, `refunded_by_relay`, `expired`, `failed`.
   Without a credential the answer is the status view with `"redacted": true` (no payout, refund or relay
   addresses). Send `x-order-token: <manageToken>` or the creating partner's `x-api-key` for the full view.

## Modes

| `mode` | Meaning |
| --- | --- |
| `float` (default) | The amount received follows the market until the swap executes. |
| `private` | Private mode: a private route that breaks the public link between sender and recipient. Same inputs as `float`. |

`fixed` is no longer offered and answers `400 FIXED_REMOVED`.

## Errors

Every error is JSON: `{ "error": "CODE", "message": "human text" }`. Branch on `error`, show `message`.
Seen live while writing these examples:

```json
{"error":"BELOW_MINIMUM","message":"amount below the minimum. Send at least 24.086028072289156626 USDT"}
{"error":"FIXED_REMOVED","message":"fixed rate is no longer offered; use float or private"}
{"error":"NOT_FOUND","message":"order not found"}
{"error":"UNAUTHORIZED","message":"missing or invalid x-api-key"}
```

The full list of codes is at https://conzeal.xyz/docs (Errors).

## Rate limits

Per client IP, per minute: quote 60, create order 30. Responses carry `x-ratelimit-limit`,
`x-ratelimit-remaining` and `x-ratelimit-reset`; a `429 RATE_LIMITED` also carries `retry-after`.

## Not verified live

The create-order examples were not run against the live API, because that would open a real order. Their field
names (`id`, `state`, `send.symbol`, `deposit.address`, `deposit.expectedGross`, `deposit.deadline`,
`manageToken`) come from the API reference at https://conzeal.xyz/docs. The full (non-redacted) order view was
not read live for the same reason.
