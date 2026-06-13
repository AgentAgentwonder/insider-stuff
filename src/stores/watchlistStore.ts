import { create } from "zustand";
interface WatchlistState {
  symbols: string[];
  add: (s: string) => void;
  remove: (s: string) => void;
}
export const useWatchlistStore = create<WatchlistState>((set) => ({
  symbols: [],
  add: (s) => set((st) => (st.symbols.includes(s) ? st : { symbols: [...st.symbols, s] })),
  remove: (s) => set((st) => ({ symbols: st.symbols.filter((x) => x !== s) })),
}));