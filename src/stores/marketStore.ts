import { create } from "zustand";
import type { Mover, EconomicEvent, TickerSnapshot } from "@/types/market";

interface MarketState {
  topGainers: Mover[];
  topLosers: Mover[];
  events: EconomicEvent[];
  tickers: Record<string, TickerSnapshot>;
  pending: Record<string, boolean>;
  setMovers: (g: Mover[], l: Mover[]) => void;
  setEvents: (e: EconomicEvent[]) => void;
  upsertTicker: (t: TickerSnapshot) => void;
  setPending: (sym: string, b: boolean) => void;
}
export const useMarketStore = create<MarketState>((set) => ({
  topGainers: [],
  topLosers: [],
  events: [],
  tickers: {},
  pending: {},
  setMovers: (topGainers, topLosers) => set({ topGainers, topLosers }),
  setEvents: (events) => set({ events }),
  upsertTicker: (t) =>
    set((s) => ({ tickers: { ...s.tickers, [t.symbol.toUpperCase()]: t } })),
  setPending: (sym, b) =>
    set((s) => ({ pending: { ...s.pending, [sym.toUpperCase()]: b } })),
}));