// List send chains, the tokens sendable on one chain, and the number of payout targets. Open, no key.
//   node networks.mjs [chainId]
import { call } from "./conzeal.mjs";

const chainId = Number(process.argv[2] ?? 56);

const net = await call("/v1/networks");
console.log(`platform fee: ${net.platformFeeBps} bps   modes: ${net.modes.join(", ")}`);
for (const n of net.networks) {
  console.log(`  ${n.chainId}\t${n.name}\tnetwork=${n.network}\tconfirmations=${n.confirmations}\tdepositAddressFlow=${n.depositAddressFlow}`);
}

const one = await call(`/v1/currencies?chainId=${chainId}`);
console.log(`\nsendable on ${one.chainId}: ${one.send.map((t) => t.symbol).join(", ")}`);

const all = await call("/v1/currencies");
console.log(`payout targets: ${all.receive.length} (e.g. ${all.receive.slice(0, 5).map((r) => `${r.symbol}:${r.network}`).join(", ")})`);
const tagged = all.receive.filter((r) => r.hasTag).length;
console.log(`targets that need a memo/tag (send receiveTag): ${tagged}`);
