import type { CryptoToken } from "@/types/crypto";

const BASE = "https://api.coingecko.com/api/v3";

export async function getTrendingCoins(): Promise<string[]> {
  const res = await fetch(`${BASE}/search/trending`);
  if (!res.ok) throw new Error("CoinGecko trending failed");
  const json = await res.json();
  return (json.coins ?? []).map((c: any) => c.item.id as string);
}

export async function getTopCoins(page = 1): Promise<CryptoToken[]> {
  const url = `${BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=${page}&sparkline=true&price_change_percentage=1h%2C24h%2C7d`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("CoinGecko markets failed");
  const json = await res.json();
  return json.map((c: any): CryptoToken => ({
    id: c.id,
    symbol: (c.symbol ?? "").toUpperCase(),
    name: c.name,
    image: c.image,
    price: c.current_price ?? 0,
    marketCap: c.market_cap ?? 0,
    volume24h: c.total_volume ?? 0,
    change1h: c.price_change_percentage_1h_in_currency ?? 0,
    change24h: c.price_change_percentage_24h_in_currency ?? 0,
    change7d: c.price_change_percentage_7d_in_currency ?? 0,
    sparkline7d: c.sparkline_in_7d?.price ?? [],
    rank: c.market_cap_rank ?? 9999,
  }));
}

export async function getCoinMarkets(ids: string[]): Promise<CryptoToken[]> {
  if (!ids.length) return [];
  const url = `${BASE}/coins/markets?vs_currency=usd&ids=${ids.join(",")}&sparkline=true&price_change_percentage=1h%2C24h%2C7d`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("CoinGecko ids failed");
  const json = await res.json();
  return json.map((c: any): CryptoToken => ({
    id: c.id, symbol: (c.symbol ?? "").toUpperCase(), name: c.name, image: c.image,
    price: c.current_price ?? 0, marketCap: c.market_cap ?? 0, volume24h: c.total_volume ?? 0,
    change1h: c.price_change_percentage_1h_in_currency ?? 0,
    change24h: c.price_change_percentage_24h_in_currency ?? 0,
    change7d: c.price_change_percentage_7d_in_currency ?? 0,
    sparkline7d: c.sparkline_in_7d?.price ?? [],
    rank: c.market_cap_rank ?? 9999,
  }));
}