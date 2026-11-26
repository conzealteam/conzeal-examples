// Fee-inclusive quote for one swap. Open, no key. Valid for about 60 seconds.
//   node quote.mjs [chainId] [sendToken] [amount] [receiveToken] [receiveNetwork] [float|private]
// CONZEAL_PARTNER_ID=<your public partner id> includes your partner fee.
import { call, ConzealError } from "./conzeal.mjs";

const [chainId = "56", sendToken = "USDT", amount = "250", receiveToken = "BTC", receiveNetwork = "BTC", mode = "float"] =
  process.argv.slice(2);
const q = new URLSearchParams({ chainId, sendToken, amount, receiveToken, receiveNetwork, mode });
if (process.env.CONZEAL_PARTNER_ID) q.set("partner", process.env.CONZEAL_PARTNER_ID);

try {
  const r = await call(`/v1/quote?${q}`);
  const s = r.send.symbol;
  console.log(`mode:          ${r.mode}`);
  console.log(`you send:      ${r.amounts.gross} ${s} on chain ${r.chainId}`);
  console.log(`platform fee:  ${r.amounts.platformFee} ${s} (${r.fees.platformBps} bps)`);
  console.log(`partner fee:   ${r.amounts.partnerFee} ${s} (${r.fees.partnerBps} bps)`);
  console.log(`swapped (net): ${r.amounts.net} ${s}`);
  console.log(`recipient gets about ${r.receive.amount} ${r.receive.symbol} on ${r.receive.network}`);
  console.log(`minimum gross: ${r.minimumGross ?? "n/a"} ${s}`);
  console.log(`expires:       ${r.expiresAt}`);
} catch (e) {
  // e.g. 400 BELOW_MINIMUM: amount below the minimum. Send at least 24.08 USDT
  if (e instanceof ConzealError) console.error(e.message);
  else throw e;
  process.exitCode = 1;
}
