import { create } from "zustand";
import type { Trade } from "@/types/trade";

interface JournalState {
  trades: Trade[];
  setTrades: (t: Trade[]) => void;
  addTrade: (t: Omit<Trade, "id"> & { id?: string }) => Trade;
  updateTrade: (id: string, patch: Partial<Trade>) => void;
  removeTrade: (id: string) => void;
}
export const useJournalStore = create<JournalState>((set) => ({
  trades: [],
  setTrades: (trades) => set({ trades }),
  addTrade: (t) => {
    const trade: Trade = { ...t, id: t.id ?? crypto.randomUUID() } as Trade;
    set((s) => ({ trades: [trade, ...s.trades] }));
    return trade;
  },
  updateTrade: (id, patch) =>
    set((s) => ({ trades: s.trades.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
  removeTrade: (id) => set((s) => ({ trades: s.trades.filter((t) => t.id !== id) })),
}));