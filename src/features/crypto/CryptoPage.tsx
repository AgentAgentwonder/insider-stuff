import { useCrypto } from "./useCrypto";
import { CryptoStats } from "./CryptoStats";
import { CryptoFilters } from "./CryptoFilters";
import { CryptoTable } from "./CryptoTable";

export function CryptoPage() {
  const { isLoading, lastUpdated, error, refresh } = useCrypto();
  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-lg font-mono uppercase tracking-widest text-foreground">Trending Crypto</h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">Live from CoinGecko · refreshes every 60s</p>
      </div>
      <CryptoStats isLoading={isLoading} lastUpdated={lastUpdated} />
      <CryptoFilters onRefresh={refresh} />
      <CryptoTable isLoading={isLoading} error={error} onRetry={refresh} />
    </div>
  );
}