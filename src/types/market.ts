export interface MarketSession {
  name: "Pre-Market" | "Open" | "Lunch" | "Power Hour" | "After-Hours" | "Closed";
  start: string; // HH:mm ET
  end: string;
}
export interface Mover {
  symbol: string;
  name: string;
  price: number;
  changePct: number;
  rangeLow: number;
  rangeHigh: number;
}
export interface EconomicEvent {
  time: string;
  title: string;
  impact: "low" | "medium" | "high";
}

export interface TickerSnapshot {
  symbol: string;
  name: string;
  rank?: number;
  price: number;
  change1h: number;
  change24h: number;
  volume: number;
  avgVolume: number;
  low52w: number;
  high52w: number;
  sparkline: number[];
  earningsInDays?: number | null;
  fetchedAt: number;
}