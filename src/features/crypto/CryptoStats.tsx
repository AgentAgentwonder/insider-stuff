import { useCryptoStore } from "@/stores/cryptoStore";
import { useEffect, useState } from "react";

export function CryptoStats({ isLoading, lastUpdated }: { isLoading: boolean; lastUpdated: number | null }) {
  const tokens = useCryptoStore((s) => s.tokens);
  const trendingCount = tokens.filter((t) => t.isTrending).length;
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const seconds = lastUpdated ? Math.floor((now - lastUpdated) / 1000) : null;
  return (
    <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono uppercase tracking-wider">
      <Stat label="Tokens" value={String(tokens.length)} />
      <Stat label="🔥 Trending" value={String(trendingCount)} />
      <Stat label="Last update" value={seconds != null ? `${seconds}s ago` : "—"} />
      {isLoading && (
        <span className="flex items-center gap-1.5 text-accent">
          <span className="w-1.5 h-1.5 rounded-full bg-accent" style={{ animation: "pulse-dot 1s infinite" }} />
          Updating…
        </span>
      )}
    </div>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 bg-surface border border-border rounded px-2.5 py-1.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}