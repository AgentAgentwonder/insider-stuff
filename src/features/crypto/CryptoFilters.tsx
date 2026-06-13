import { Search, RotateCw } from "lucide-react";
import { useCryptoStore } from "@/stores/cryptoStore";
import type { CryptoSortKey } from "@/types/crypto";

const PRESETS: { label: string; key: CryptoSortKey; dir: "asc" | "desc" }[] = [
  { label: "Top Gainers 24h", key: "change24h", dir: "desc" },
  { label: "Top Losers 24h", key: "change24h", dir: "asc" },
  { label: "Highest Volume", key: "volume24h", dir: "desc" },
  { label: "Most Trending", key: "rank", dir: "asc" },
];

export function CryptoFilters({ onRefresh }: { onRefresh: () => void }) {
  const { filters, setFilters } = useCryptoStore();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative flex-1 min-w-[200px] max-w-xs">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          placeholder="search token…"
          className="w-full bg-surface border border-border rounded pl-9 pr-3 py-1.5 text-xs font-mono placeholder:text-muted-foreground focus:outline-none focus:border-accent"
        />
      </div>
      <button
        onClick={() => setFilters({ trendingOnly: !filters.trendingOnly })}
        className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider rounded border transition-colors ${
          filters.trendingOnly
            ? "bg-accent/10 border-accent text-accent"
            : "border-border text-muted-foreground hover:text-foreground"
        }`}
      >
        🔥 Trending Only
      </button>
      {PRESETS.map((p) => {
        const active = filters.sortKey === p.key && filters.sortDir === p.dir;
        return (
          <button
            key={p.label}
            onClick={() => setFilters({ sortKey: p.key, sortDir: p.dir })}
            className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider rounded border transition-colors ${
              active ? "bg-accent/10 border-accent text-accent" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {p.label}
          </button>
        );
      })}
      <div className="flex border border-border rounded overflow-hidden">
        {(["1h", "24h", "7d"] as const).map((tf) => (
          <button
            key={tf}
            onClick={() => setFilters({ timeframe: tf })}
            className={`px-2.5 py-1.5 text-[10px] font-mono ${
              filters.timeframe === tf ? "bg-accent/10 text-accent" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tf}
          </button>
        ))}
      </div>
      <button
        onClick={onRefresh}
        className="ml-auto p-1.5 rounded border border-border text-muted-foreground hover:text-accent hover:border-accent"
        title="Refresh"
      >
        <RotateCw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}