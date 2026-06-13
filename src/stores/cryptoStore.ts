import { create } from "zustand";
import type { CryptoToken, CryptoFilters } from "@/types/crypto";

interface CryptoState {
  tokens: CryptoToken[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;
  filters: CryptoFilters;
  setTokens: (t: CryptoToken[]) => void;
  setLoading: (b: boolean) => void;
  setError: (e: string | null) => void;
  setFilters: (f: Partial<CryptoFilters>) => void;
}

export const useCryptoStore = create<CryptoState>((set) => ({
  tokens: [],
  isLoading: false,
  error: null,
  lastUpdated: null,
  filters: {
    search: "",
    trendingOnly: false,
    sortKey: "marketCap",
    sortDir: "desc",
    timeframe: "24h",
  },
  setTokens: (tokens) => set({ tokens, lastUpdated: Date.now(), error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setFilters: (f) => set((s) => ({ filters: { ...s.filters, ...f } })),
}));