// Runs the read-only examples against the live API and checks every field they rely on.
// Exits 1 on a changed shape or a failing example. Never creates an order.
//   node scripts/check.mjs            (Node 18+, plus curl and python3 for those examples)
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const API = (process.env.CONZEAL_API || "https://conzeal.xyz").replace(/\/+$/, "");
let failed = 0;

function ok(name, cond, detail = "") {
  console.log(`${cond ? "ok  " : "FAIL"}  ${name}${!cond && detail ? `  (${detail})` : ""}`);
  if (!cond) failed++;
}
const isStr = (v) => typeof v === "string";
const isNum = (v) => typeof v === "number";
const isBool = (v) => typeof v === "boolean";
const isDec = (v) => isStr(v) && /^\d+(\.\d+)?$/.test(v);

async function get(path, init) {
  const res = await fetch(API + path, init);
  return { status: res.status, headers: res.headers, body: await res.json().catch(() => null) };
}

function run(name, cmd, args, cwd, expectFail = false) {
  try {
    const out = execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, CONZEAL_PARTNER_ID: "" } });
    ok(`example ${name}`, !expectFail, "expected a non-zero exit");
    return out;
  } catch (e) {
    ok(`example ${name}`, expectFail, (e.stderr || e.message).toString().trim().split("\n")[0]);
    return (e.stderr || "").toString();
  }
}

// ── shapes ──────────────────────────────────────────────────────────────────────────────────────────────────────
const net = await get("/v1/networks");
ok("GET /v1/networks 200", net.status === 200);
const n = net.body ?? {};
ok("networks: platformFeeBps, modes", isNum(n.platformFeeBps) && Array.isArray(n.modes));
ok("networks: four send chains 1, 56, 4663, 8453",
  JSON.stringify((n.networks ?? []).map((x) => x.chainId).sort((a, b) => a - b)) === "[1,56,4663,8453]");
ok("networks[]: chainId name network networkCodes confirmations depositAddressFlow minOrderUsd router",
  (n.networks ?? []).every((x) => isNum(x.chainId) && isStr(x.name) && isStr(x.network) && Array.isArray(x.networkCodes) &&
    isNum(x.confirmations) && isBool(x.depositAddressFlow) && isNum(x.minOrderUsd) && (x.router === null || isStr(x.router))));

const cur56 = await get("/v1/currencies?chainId=56");
ok("GET /v1/currencies?chainId=56: { chainId, send[] }", cur56.status === 200 && cur56.body?.chainId === 56 && Array.isArray(cur56.body?.send));
ok("send[]: symbol, address (string|null)", (cur56.body?.send ?? []).every((t) => isStr(t.symbol) && (t.address === null || isStr(t.address))));
ok("send[] on 56 has USDT", (cur56.body?.send ?? []).some((t) => t.symbol === "USDT"));

const all = await get("/v1/currencies");
ok("GET /v1/currencies: { send: {chainId: []}, receive[] }", all.status === 200 && typeof all.body?.send === "object" && Array.isArray(all.body?.receive));
ok("receive[]: symbol, network, hasTag", (all.body?.receive ?? []).every((r) => isStr(r.symbol) && isStr(r.network) && isBool(r.hasTag)));
ok("receive[] has BTC:BTC", (all.body?.receive ?? []).some((r) => r.symbol === "BTC" && r.network === "BTC"));

const q = await get("/v1/quote?chainId=56&sendToken=USDT&receiveToken=BTC&receiveNetwork=BTC&amount=250&mode=float");
const b = q.body ?? {};
ok("GET /v1/quote 200", q.status === 200, JSON.stringify(b).slice(0, 120));
ok("quote: mode chainId send.symbol receive.{symbol,network,amount}",
  b.mode === "float" && b.chainId === 56 && b.send?.symbol === "USDT" && b.receive?.symbol === "BTC" && b.receive?.network === "BTC" && isDec(b.receive?.amount));
ok("quote: amounts.{gross,platformFee,partnerFee,net} decimals + raw",
  ["gross", "platformFee", "partnerFee", "net"].every((k) => isDec(b.amounts?.[k]) && isStr(b.amounts?.raw?.[k])));
ok("quote: fee is 0.40% (platformFee 1 on 250)", b.amounts?.platformFee === "1" && b.fees?.platformBps === 40);
ok("quote: fees.partnerBps, minimumGross, expiresAt", isNum(b.fees?.partnerBps) && isDec(b.minimumGross) && !Number.isNaN(Date.parse(b.expiresAt)));
ok("quote: rate limit headers", q.headers.has("x-ratelimit-limit") && q.headers.has("x-ratelimit-remaining"));

const qp = await get("/v1/quote?chainId=8453&sendToken=ETH&receiveToken=XMR&receiveNetwork=XMR&amount=0.05&mode=private");
ok("GET /v1/quote mode=private 200", qp.status === 200 && qp.body?.mode === "private", JSON.stringify(qp.body).slice(0, 120));

const low = await get("/v1/quote?chainId=56&sendToken=USDT&receiveToken=BTC&receiveNetwork=BTC&amount=1");
ok("quote below minimum: 400 BELOW_MINIMUM", low.status === 400 && low.body?.error === "BELOW_MINIMUM" && isStr(low.body?.message));

const fixed = await get("/v1/quote?chainId=56&sendToken=USDT&receiveToken=BTC&receiveNetwork=BTC&amount=250&mode=fixed");
ok("quote mode=fixed: 400 FIXED_REMOVED", fixed.status === 400 && fixed.body?.error === "FIXED_REMOVED");

const nf = await get("/v1/orders/not-a-real-order-id");
ok("GET /v1/orders/<unknown>: 404 NOT_FOUND", nf.status === 404 && nf.body?.error === "NOT_FOUND");

// The key is checked before anything else happens, so a placeholder key never creates an order.
const unauth = await get("/v1/orders", {
  method: "POST",
  headers: { "content-type": "application/json", "x-api-key": "YOUR_PARTNER_KEY" },
  body: JSON.stringify({ chainId: 56, sendToken: "USDT", amount: "250", receiveToken: "BTC", receiveNetwork: "BTC",
    receiveAddress: "bc1qexampleexampleexampleexampleexample00", refundAddress: "0x1111111111111111111111111111111111111111" }),
});
ok("POST /v1/orders with a placeholder key: 401 UNAUTHORIZED", unauth.status === 401 && unauth.body?.error === "UNAUTHORIZED");

const embed = await fetch("https://conzeal.xyz/embed?to=BTC:BTC&accent=4f46e5");
ok("GET /embed 200", embed.status === 200);
ok("/embed allows framing (frame-ancestors *)", /frame-ancestors \*/.test(embed.headers.get("content-security-policy") ?? ""));

// ── the examples themselves ─────────────────────────────────────────────────────────────────────────────────────
const curl = join(ROOT, "api/curl"), node = join(ROOT, "api/node"), py = join(ROOT, "api/python");
run("curl networks.sh", "bash", ["networks.sh", "56"], curl);
const cq = run("curl quote.sh", "bash", ["quote.sh"], curl);
ok("curl quote.sh output has amounts", cq.includes('"amounts"'));
run("node networks.mjs", "node", ["networks.mjs", "56"], node);
const nq = run("node quote.mjs", "node", ["quote.mjs"], node);
ok("node quote.mjs prints the fee", nq.includes("platform fee:  1 USDT (40 bps)"));
const ns = run("node order-status.mjs <unknown>", "node", ["order-status.mjs", "not-a-real-order-id"], node, true);
ok("node order-status.mjs reports NOT_FOUND", ns.includes("NOT_FOUND"));
run("python networks.py", "python3", ["networks.py", "56"], py);
const pq = run("python quote.py", "python3", ["quote.py"], py);
ok("python quote.py prints the fee", pq.includes("platform fee:  1 USDT (40 bps)"));
const ps = run("python order_status.py <unknown>", "python3", ["order_status.py", "not-a-real-order-id"], py, true);
ok("python order_status.py reports NOT_FOUND", ps.includes("NOT_FOUND"));

console.log(failed ? `\n${failed} check(s) failed` : "\nall checks passed");
process.exit(failed ? 1 : 0);
