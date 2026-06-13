import { useMemo } from "react";
import { useCryptoStore } from "@/stores/cryptoStore";
import type { CryptoSortKey } from "@/types/crypto";
import { CryptoRow } from "./CryptoRow";
import { LoadingRows } from "@/components/shared/LoadingRows";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Bitcoin } from "lucide-react";

const COLS: { key: CryptoSortKey | "name" | "spark" | "ask"; label: string; sortable?: boolean; align?: "right" | "left" }[] = [
  { key: "rank", label: "#", sortable: true },
  { key: "name", label: "Token" },
  { key: "rank", label: "🔥" },
  { key: "price", label: "Price", sortable: true, align: "right" },
  { key: "change1h", label: "1h %", sortable: true, align: "right" },
  { key: "change24h", label: "24h %", sortable: true, align: "right" },
  { key: "change7d", label: "7d %", sortable: true, align: "right" },
  { key: "volume24h", label: "Vol 24h", sortable: true, align: "right" },
  { key: "marketCap", label: "Mkt Cap", sortable: true, align: "right" },
  { key: "spark", label: "7d" },
  { key: "ask", label: "" },
];

export function CryptoTable({ isLoading, error, onRetry }: { isLoading: boolean; error: string | null; onRetry: () => void }) {
  const { tokens, filters, setFilters } = useCryptoStore();

  const rows = useMemo(() => {
    let r = tokens;
    if (filters.trendingOnly) r = r.filter((t) => t.isTrending);
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      r = r.filter((t) => t.name.toLowerCase().includes(q) || t.symbol.toLowerCase().includes(q));
    }
    const dir = filters.sortDir === "asc" ? 1 : -1;
    const k = filters.sortKey;
    r = [...r].sort((a, b) => ((a[k] ?? 0) > (b[k] ?? 0) ? dir : (a[k] ?? 0) < (b[k] ?? 0) ? -dir : 0));
    return r;
  }, [tokens, filters]);

  if (error && tokens.length === 0) return <ErrorState message={error} onRetry={onRetry} />;
  if (isLoading && tokens.length === 0) return <LoadingRows rows={10} />;
  if (!rows.length)
    return (
      <EmptyState
        icon={<Bitcoin className="w-6 h-6" />}
        title="No tokens match"
        description="Adjust filters or clear the search to see the full market."
      />
    );

  return (
    <div className="bg-surface border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto terminal-scrollbar">
        <table className="w-full text-xs font-mono">
          <thead className="bg-bg/50 border-b border-border">
            <tr>
              {COLS.map((c) => (
                <th
                  key={c.label}
                  className={`px-3 py-2.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold ${
                    c.align === "right" ? "text-right" : "text-left"
                  } ${c.sortable ? "cursor-pointer hover:text-accent" : ""}`}
                  onClick={
                    c.sortable
                      ? () =>
                          setFilters({
                            sortKey: c.key as CryptoSortKey,
                            sortDir:
                              filters.sortKey === c.key && filters.sortDir === "desc" ? "asc" : "desc",
                          })
                      : undefined
                  }
                >
                  {c.label}
                  {c.sortable && filters.sortKey === c.key && (
                    <span className="ml-1 text-accent">{filters.sortDir === "desc" ? "↓" : "↑"}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <CryptoRow key={t.id} token={t} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}