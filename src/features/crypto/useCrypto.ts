import { useEffect, useState } from "react";
import { getTopCoins, getTrendingCoins } from "@/lib/api/coingecko";
import { useCryptoStore } from "@/stores/cryptoStore";

export function useCrypto() {
  const { setTokens, setLoading, setError, isLoading, lastUpdated, error } = useCryptoStore();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let retryId: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      setLoading(true);
      try {
        const [tokens, trending] = await Promise.all([
          getTopCoins(1),
          getTrendingCoins().catch(() => [] as string[]),
        ]);
        if (cancelled) return;
        const trendingSet = new Set(trending);
        setTokens(tokens.map((t) => ({ ...t, isTrending: trendingSet.has(t.id) })));
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message ?? "Failed to load market data");
        retryId = setTimeout(() => setTick((n) => n + 1), 30_000);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    const id = setInterval(() => setTick((n) => n + 1), 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
      if (retryId) clearTimeout(retryId);
    };
  }, [tick, setTokens, setLoading, setError]);

  return { isLoading, lastUpdated, error, refresh: () => setTick((n) => n + 1) };
}