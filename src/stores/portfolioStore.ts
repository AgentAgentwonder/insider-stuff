import { create } from "zustand";
import type { PortfolioStat } from "@/types/portfolio";

interface PortfolioState {
  stats: PortfolioStat[];
  setStats: (s: PortfolioStat[]) => void;
}
export const usePortfolioStore = create<PortfolioState>((set) => ({
  stats: [],
  setStats: (stats) => set({ stats }),
}));