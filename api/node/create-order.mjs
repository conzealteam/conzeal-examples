// Create a swap order. THIS CREATES A REAL ORDER with a one-time deposit address.
// Nothing moves until someone sends funds there; an unpaid order expires at its deadline.
// The script stops after printing the order. Do not send funds unless you mean to swap.
//
//   CONZEAL_API_KEY=... RECEIVE_ADDRESS=... REFUND_ADDRESS=0x... node create-order.mjs [--yes]
//
// CONZEAL_API_KEY: your partner key. Keep it on a server, never in a browser bundle.
// RECEIVE_ADDRESS: payout address on the receive network (here BTC).
// REFUND_ADDRESS:  EVM wallet you control on the send chain. Required for token sends.
// Without --yes it prints the request and exits.
import { call, ConzealError } from "./conzeal.mjs";

const { CONZEAL_API_KEY, RECEIVE_ADDRESS, REFUND_ADDRESS } = process.env;
if (!CONZEAL_API_KEY || !RECEIVE_ADDRESS || !REFUND_ADDRESS) {
  console.error("set CONZEAL_API_KEY, RECEIVE_ADDRESS and REFUND_ADDRESS");
  process.exit(2);
}

const body = {
  chainId: 56,
  sendToken: "USDT",
  amount: "250",
  receiveToken: "BTC",
  receiveNetwork: "BTC",
  receiveAddress: RECEIVE_ADDRESS,
  refundAddress: REFUND_ADDRESS,
  mode: "float",
};

if (!process.argv.includes("--yes")) {
  console.log("Dry run. Would POST /v1/orders with:\n" + JSON.stringify(body, null, 2));
  console.log("Run again with --yes to create the order.");
  process.exit(0);
}

try {
  const o = await call("/v1/orders", { method: "POST", body, headers: { "x-api-key": CONZEAL_API_KEY } });
  console.log(`order id:     ${o.id}   (state ${o.state})`);
  console.log(`send exactly: ${o.deposit.expectedGross} ${o.send.symbol} on chain ${o.chainId}`);
  console.log(`to:           ${o.deposit.address}`);
  console.log(`before:       ${o.deposit.deadline}`);
  // manageToken is returned once. Store it like a password: it can manage the order. The id alone only tracks it.
  console.log(`manageToken:  store it now, it is not shown again (${o.manageToken.length} chars)`);
  console.log("Stopped here. No funds were sent.");
} catch (e) {
  if (e instanceof ConzealError) console.error(e.message);
  else throw e;
  process.exitCode = 1;
}
