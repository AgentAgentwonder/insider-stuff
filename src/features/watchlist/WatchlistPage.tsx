import { EmptyState } from "@/components/shared/EmptyState";
import { Eye } from "lucide-react";
import { AddTickerBar } from "./AddTickerBar";
import { WatchlistRow } from "./WatchlistRow";
import { useWatchlistData } from "./useWatchlistData";

const HEADERS = ["#", "Ticker", "Company", "Price", "1h %", "24h %", "Volume", "Vs Avg", "52W Range", ""];

export function WatchlistPage() {
  const { symbols, tickers } = useWatchlistData();
  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-lg font-mono uppercase tracking-widest text-foreground">Watchlist</h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">{symbols.length} symbols tracked</p>
      </div>
      <AddTickerBar />
      {symbols.length === 0 ? (
        <EmptyState
          icon={<Eye className="w-6 h-6" />}
          title="No symbols yet"
          description="Add tickers above to track them across sessions."
        />
      ) : (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto terminal-scrollbar">
            <table className="w-full text-xs font-mono">
              <thead className="bg-bg/50 border-b border-border">
                <tr>
                  {HEADERS.map((h, i) => (
                    <th key={i} className={`px-3 py-2.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold ${i >= 3 && i <= 6 ? "text-right" : "text-left"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {symbols.map((sym, i) => (
                  <WatchlistRow key={sym} symbol={sym} snap={tickers[sym.toUpperCase()]} rank={i + 1} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}