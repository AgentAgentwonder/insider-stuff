import type { TickerSnapshot } from "@/types/market";

// Deterministic offline snapshot generator. When VITE_POLYGON_API_KEY is
// configured the desktop port will replace this with the real Polygon call —
// signature stays identical.
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

const NAMES: Record<string, string> = {
  AAPL: "Apple Inc.", MSFT: "Microsoft Corp.", NVDA: "NVIDIA Corp.",
  TSLA: "Tesla Inc.", AMZN: "Amazon.com Inc.", GOOGL: "Alphabet Inc.",
  META: "Meta Platforms", AMD: "Advanced Micro Devices", SPY: "SPDR S&P 500",
  QQQ: "Invesco QQQ Trust", COIN: "Coinbase Global", PLTR: "Palantir",
};

export async function getTickerSnapshot(symbol: string): Promise<TickerSnapshot> {
  const sym = symbol.toUpperCase().trim();
  const seed = hash(sym + new Date().toDateString());
  const r = rng(seed);
  const basePrice = 20 + r() * 480;
  const change24h = (r() - 0.5) * 12;
  const change1h = change24h * 0.2 + (r() - 0.5) * 1.5;
  const volume = Math.round((1 + r() * 50) * 1_000_000);
  const avgVolume = Math.round(volume * (0.6 + r() * 0.9));
  const low52w = basePrice * (0.55 + r() * 0.2);
  const high52w = basePrice * (1.05 + r() * 0.35);
  const sparkline = Array.from({ length: 24 }, (_, i) => {
    const drift = (i / 24) * change24h * 0.01 * basePrice;
    return basePrice - drift + (r() - 0.5) * basePrice * 0.02;
  });
  const earningsRoll = Math.floor(r() * 30) - 5;
  const earningsInDays = earningsRoll >= 0 && earningsRoll <= 20 ? earningsRoll : null;
  return {
    symbol: sym,
    name: NAMES[sym] ?? sym,
    price: basePrice,
    change1h,
    change24h,
    volume,
    avgVolume,
    low52w,
    high52w,
    sparkline,
    earningsInDays,
    fetchedAt: Date.now(),
  };
}