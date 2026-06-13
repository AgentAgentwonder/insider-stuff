import { useEffect } from "react";
import { useWatchlistStore } from "@/stores/watchlistStore";
import { useMarketStore } from "@/stores/marketStore";
import { getTickerSnapshot } from "@/lib/api/snapshot";

export function useWatchlistData() {
  const symbols = useWatchlistStore((s) => s.symbols);
  const tickers = useMarketStore((s) => s.tickers);
  const pending = useMarketStore((s) => s.pending);
  const upsertTicker = useMarketStore((s) => s.upsertTicker);
  const setPending = useMarketStore((s) => s.setPending);

  useEffect(() => {
    let cancelled = false;
    symbols.forEach((sym) => {
      const key = sym.toUpperCase();
      const snap = tickers[key];
      const stale = !snap || Date.now() - snap.fetchedAt > 60_000;
      if (stale && !pending[key]) {
        setPending(key, true);
        getTickerSnapshot(key)
          .then((s) => {
            if (!cancelled) upsertTicker(s);
          })
          .finally(() => {
            if (!cancelled) setPending(key, false);
          });
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbols]);

  return { symbols, tickers, pending };
}