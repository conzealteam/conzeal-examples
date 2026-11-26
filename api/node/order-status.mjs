// Read an order, optionally until it ends. Open endpoint.
//   node order-status.mjs <orderId> [--watch]
// No credential: the status view ("redacted": true). With CONZEAL_ORDER_TOKEN (the order's manageToken) or
// CONZEAL_API_KEY (the partner that created it): the full view with payout and refund addresses.
import { call, ConzealError } from "./conzeal.mjs";

const id = process.argv[2];
if (!id || id.startsWith("--")) {
  console.error("usage: node order-status.mjs <orderId> [--watch]");
  process.exit(2);
}
const headers = process.env.CONZEAL_ORDER_TOKEN
  ? { "x-order-token": process.env.CONZEAL_ORDER_TOKEN }
  : process.env.CONZEAL_API_KEY
    ? { "x-api-key": process.env.CONZEAL_API_KEY }
    : {};
const watch = process.argv.includes("--watch");

try {
  for (;;) {
    const o = await call(`/v1/orders/${encodeURIComponent(id)}`, { headers });
    console.log(`${new Date().toISOString()}  state=${o.state}  terminal=${o.terminal}  view=${o.redacted ? "status" : "full"}`);
    if (!watch || o.terminal) break;
    await new Promise((r) => setTimeout(r, 8000)); // 8 s is what the site itself uses
  }
} catch (e) {
  // Unknown id: 404 NOT_FOUND: order not found
  if (e instanceof ConzealError) console.error(e.message);
  else throw e;
  process.exitCode = 1;
}
