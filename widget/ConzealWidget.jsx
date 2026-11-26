// CONZEAL swap widget for React. No dependencies.
//
//   <ConzealWidget refCode="0xYOUR_WALLET_ADDRESS" to="BTC:BTC" accent="4f46e5" size="standard" />
//
// refCode: your EVM wallet or referral code (25% of the CONZEAL fee on swaps made through the widget).
// to:      default receive asset, "SYMBOL" or "SYMBOL:NETWORK".
// accent:  6-digit hex for the main button; must keep 4.5:1 contrast with white or it is ignored.
// lang:    en, zh-CN, ko, ja, ru, es, vi, tr.
// size:    "standard" (420 x 600) or "compact" (360 x 560).
// Do not add a sandbox attribute to the iframe.

const SIZES = {
  compact: { width: 360, height: 560 },
  standard: { width: 420, height: 600 },
};

export function conzealEmbedUrl({ refCode, to, accent, lang } = {}) {
  const q = new URLSearchParams();
  if (refCode) q.set("ref", refCode);
  if (to) q.set("to", to);
  if (accent) q.set("accent", String(accent).replace(/^#/, ""));
  if (lang) q.set("lang", lang);
  const qs = q.toString();
  return `https://conzeal.xyz/embed${qs ? `?${qs}` : ""}`;
}

export default function ConzealWidget({ refCode, to, accent, lang, size = "standard", style }) {
  const { width, height } = SIZES[size] ?? SIZES.standard;
  return (
    <iframe
      src={conzealEmbedUrl({ refCode, to, accent, lang })}
      width={width}
      height={height}
      style={{ border: 0, borderRadius: 24, maxWidth: "100%", ...style }}
      loading="lazy"
      title="CONZEAL swap"
    />
  );
}
