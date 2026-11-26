# Security

## Reporting a problem

Email **support@conzeal.xyz** with a description, the steps to reproduce it and, if it concerns an order,
the order ID. Please do not open a public issue for anything that could put funds at risk.

## Official channels

- Website: https://conzeal.xyz
- X: [@conzealai](https://x.com/conzealai)
- Email: support@conzeal.xyz (support), partners@conzeal.xyz (API keys and partnerships)

Anything else that claims to be CONZEAL is not us. We never ask for a seed phrase, a private key or a wallet
connection.

## Token

The CONZEAL token is not live yet. When it launches, the contract address will be posted first by
[@conzealai](https://x.com/conzealai). Treat any token or contract address from another source as fake.

## Scope of this repository

This repository holds integration examples only. It contains no keys and no part of the service itself.
The contract addresses the service uses on each chain are published by the API itself:
`GET https://conzeal.xyz/v1/networks` (fields `router` and `forwarderFactory`). Public order numbers are at
https://conzeal.xyz/proof.
