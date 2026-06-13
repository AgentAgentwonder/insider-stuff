export interface CryptoToken {
  id: string;
  symbol: string;
  name: string;
  image: string;
  price: number;
  marketCap: number;
  volume24h: number;
  change1h: number;
  change24h: number;
  change7d: number;
  sparkline7d: number[];
  rank: number;
  isTrending?: boolean;
}
export type CryptoSortKey =
  | "rank"
  | "price"
  | "change1h"
  | "change24h"
  | "change7d"
  | "volume24h"
  | "marketCap";
export interface CryptoFilters {
  search: string;
  trendingOnly: boolean;
  sortKey: CryptoSortKey;
  sortDir: "asc" | "desc";
  timeframe: "1h" | "24h" | "7d";
}