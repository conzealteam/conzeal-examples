# Swap widget

One iframe that puts the CONZEAL swap box on your page. No script, no key, no build step.
The same line is made for you at https://conzeal.xyz/widget, with a live preview.

| File | Use it for |
| --- | --- |
| [`plain.html`](plain.html) | Any static HTML page |
| [`ConzealWidget.jsx`](ConzealWidget.jsx) | A React app (component with props) |
| [`nextjs/app/swap/page.jsx`](nextjs/app/swap/page.jsx) | A Next.js App Router page |
| [`wordpress.html`](wordpress.html) | A WordPress "Custom HTML" block, or any site builder's HTML block |

## The URL

```
https://conzeal.xyz/embed?ref=<wallet or code>&to=<SYMBOL[:NETWORK]>&accent=<rrggbb>&lang=<locale>
```

Every parameter is optional. Anything that does not match its pattern is dropped silently; the widget still loads.

| Parameter | Value | Example | Notes |
| --- | --- | --- | --- |
| `ref` | Your EVM wallet (`0x` + 40 hex) or your referral code (3 to 20 of `a-z 0-9 _ -`) | `ref=0x…` | You receive 25% of the CONZEAL fee on every swap made through the widget, paid on chain in the swap's own sweep transaction. A wallet works without registering. Codes are made at https://conzeal.xyz/refer. Some swaps carry no referral (for example under $200 on Ethereum); the full list is in the docs under "When a referral is ignored". |
| `to` | Default receive asset: `SYMBOL` or `SYMBOL:NETWORK` | `to=BTC:BTC`, `to=USDT:TRX` | Used only if the pair is in the live list (`GET /v1/currencies`, `receive`). A bare symbol takes its first listing. |
| `accent` | 6-digit hex, `#` optional (encode it as `%23` or leave it out) | `accent=4f46e5` | Colour of the main button. It must keep 4.5:1 contrast against the white button label, otherwise it is ignored and the default indigo `#4f46e5` is used. |
| `lang` | `en`, `zh-CN`, `ko`, `ja`, `ru`, `es`, `vi`, `tr` | `lang=es` | Interface language. |
| `from` | Default send token: `SYMBOL` or `SYMBOL:CHAINID` | `from=USDT:56` | Accepted by `/embed`, not offered on the /widget page. Chain ids: 1 Ethereum, 8453 Base, 56 BNB Chain, 4663 Robinhood Chain. |
| `private` | `1` or `0` | `private=1` | Accepted by `/embed`, not offered on the /widget page. Starts the widget in Private mode, which breaks the public link between sender and recipient. |

Accent presets that pass the contrast rule: Indigo `4f46e5` (default), Violet `7c3aed`, Blue `2563eb`,
Cyan `0e7490`, Green `15803d`, Amber `b45309`, Red `dc2626`, Pink `db2777`.

## Sizes

| Preset | Width x height |
| --- | --- |
| compact | 360 x 560 |
| standard (default) | 420 x 600 |

## Rules

- **Do not sandbox the iframe.** No `sandbox` attribute. The widget runs scripts, calls the CONZEAL API and opens
  the order's Track page on conzeal.xyz in a new tab; a sandbox blocks some or all of that.
- The deposit address is never shown inside the widget. After the order is created, it opens on conzeal.xyz in a
  new tab, so your visitors can always check they are on the real site.
- The widget stores nothing and works with third-party storage blocked.
- `/embed` allows framing from any website (`Content-Security-Policy: frame-ancestors *`). That covers pages served
  over http or https only: a page opened straight from disk (`file://`) shows an empty frame. To try `plain.html`
  locally, serve the folder, for example `python3 -m http.server 8080`, and open http://127.0.0.1:8080/plain.html.

Replace `0xYOUR_WALLET_ADDRESS` in the examples with your own wallet. As written it is not a valid wallet, so the
widget simply loads without a referral.
