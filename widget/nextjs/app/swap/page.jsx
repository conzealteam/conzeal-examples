// Next.js App Router page at /swap with the CONZEAL swap widget.
// Server component: the iframe needs no client JavaScript from your app.
// Set NEXT_PUBLIC_CONZEAL_REF to your wallet or referral code (or edit the fallback below).

const REF = process.env.NEXT_PUBLIC_CONZEAL_REF || "0xYOUR_WALLET_ADDRESS";

export const metadata = { title: "Swap" };

export default function SwapPage() {
  const q = new URLSearchParams({ ref: REF, to: "BTC:BTC", accent: "4f46e5" });
  return (
    <main style={{ display: "flex", justifyContent: "center", padding: "32px 16px" }}>
      {/* Standard 420 x 600; compact is 360 x 560. Do not add a sandbox attribute. */}
      <iframe
        src={`https://conzeal.xyz/embed?${q}`}
        width={420}
        height={600}
        style={{ border: 0, borderRadius: 24, maxWidth: "100%" }}
        loading="lazy"
        title="CONZEAL swap"
      />
    </main>
  );
}
