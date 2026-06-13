import { useState } from "react";
import { Sparkles, X, ChevronRight } from "lucide-react";
import type { TickerSnapshot } from "@/types/market";
import { Sparkline } from "@/components/shared/Sparkline";
import { formatAbbreviated, formatCurrency, formatPct, pctColor } from "@/lib/utils/format";
import { useBotStore } from "@/stores/botStore";
import { useWatchlistStore } from "@/stores/watchlistStore";
import { useAlertStore } from "@/stores/alertStore";

function Bar({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, value * 100));
  const color = value > 1.5 ? "var(--accent)" : value > 1 ? "var(--success)" : "var(--muted)";
  return (
    <div className="w-20">
      <div className="h-1.5 rounded-full bg-surface-hover overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.min(100, pct)}%`, background: color }}
        />
      </div>
      <div className="text-[9px] text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}

function RangeBar({ low, high, price }: { low: number; high: number; price: number }) {
  const pct = ((price - low) / Math.max(0.0001, high - low)) * 100;
  return (
    <div className="w-24">
      <div className="relative h-1.5 rounded-full bg-surface-hover">
        <div
          className="absolute top-1/2 -translate-y-1/2 w-1.5 h-3 rounded-sm bg-accent"
          style={{ left: `${Math.max(0, Math.min(98, pct))}%` }}
        />
      </div>
      <div className="text-[9px] text-muted-foreground mt-0.5 flex justify-between">
        <span>${low.toFixed(0)}</span>
        <span>${high.toFixed(0)}</span>
      </div>
    </div>
  );
}

function Badge({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span
      className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border"
      style={{ color, borderColor: `${color}60`, background: `${color}10` }}
    >
      {children}
    </span>
  );
}

export function WatchlistRow({ symbol, snap, rank }: { symbol: string; snap?: TickerSnapshot; rank: number }) {
  const [open, setOpen] = useState(false);
  const remove = useWatchlistStore((s) => s.remove);
  const hasAlert = useAlertStore((s) => s.alerts.some((a) => a.symbol === symbol && a.enabled));

  if (!snap) {
    return (
      <tr className="border-b border-border/50">
        <td colSpan={10} className="px-3 py-3">
          <div className="h-8 rounded bg-surface-hover/50 animate-pulse" />
        </td>
      </tr>
    );
  }

  const volRatio = snap.volume / Math.max(1, snap.avgVolume);
  const volSpike = volRatio >= 1.5;
  const earningsSoon = snap.earningsInDays != null && snap.earningsInDays <= 2;

  const askAxiom = () => {
    useBotStore.getState().setContext({
      ticker: snap.symbol,
      asset: "stock",
      price: snap.price,
      changePct: snap.change24h,
    });
    useBotStore.getState().addMessage({
      role: "user",
      ticker: snap.symbol,
      content: `Give me a quick read on ${snap.symbol} — what's the setup right now?`,
    });
    useBotStore.getState().toggle(true);
  };

  return (
    <>
      <tr
        className="border-b border-border/50 hover:bg-surface-hover/40 cursor-pointer transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <td className="px-3 py-2.5 text-muted-foreground">
          <ChevronRight className={`w-3 h-3 inline transition-transform ${open ? "rotate-90" : ""}`} /> {rank}
        </td>
        <td className="px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="text-foreground font-semibold">{snap.symbol}</span>
            <div className="flex gap-1">
              {earningsSoon && <Badge color="var(--danger)">EARN {snap.earningsInDays}D</Badge>}
              {volSpike && <Badge color="var(--accent)">VOL SPIKE</Badge>}
              {hasAlert && <Badge color="var(--success)">ALERT</Badge>}
            </div>
          </div>
        </td>
        <td className="px-3 py-2.5 text-muted-foreground truncate max-w-[180px]">{snap.name}</td>
        <td className="px-3 py-2.5 text-right text-foreground">{formatCurrency(snap.price)}</td>
        <td className={`px-3 py-2.5 text-right ${pctColor(snap.change1h)}`}>{formatPct(snap.change1h)}</td>
        <td className={`px-3 py-2.5 text-right ${pctColor(snap.change24h)}`}>{formatPct(snap.change24h)}</td>
        <td className="px-3 py-2.5 text-right text-muted-foreground">{formatAbbreviated(snap.volume)}</td>
        <td className="px-3 py-2.5"><Bar value={volRatio} label={`${volRatio.toFixed(2)}x avg`} /></td>
        <td className="px-3 py-2.5"><RangeBar low={snap.low52w} high={snap.high52w} price={snap.price} /></td>
        <td className="px-3 py-2.5 text-right">
          <div className="flex items-center gap-1.5 justify-end">
            <button
              onClick={(e) => { e.stopPropagation(); askAxiom(); }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border text-[10px] uppercase tracking-wider text-muted-foreground hover:text-accent hover:border-accent"
            >
              <Sparkles className="w-3 h-3" /> Ask Axiom
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); remove(symbol); }}
              className="p-1 rounded border border-border text-muted-foreground hover:text-[color:var(--danger)] hover:border-[color:var(--danger)]"
              title="Remove"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </td>
      </tr>
      {open && (
        <tr className="border-b border-border/50 bg-bg/40">
          <td colSpan={10} className="px-6 py-4">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-[10px] uppercase text-muted-foreground font-mono mb-1">24h Chart</div>
                <Sparkline data={snap.sparkline} width={240} height={60} />
              </div>
              <div className="grid grid-cols-3 gap-4 text-[11px] font-mono">
                <div><div className="text-muted-foreground uppercase text-[9px]">Avg Vol</div><div className="text-foreground">{formatAbbreviated(snap.avgVolume)}</div></div>
                <div><div className="text-muted-foreground uppercase text-[9px]">52W Low</div><div className="text-foreground">{formatCurrency(snap.low52w)}</div></div>
                <div><div className="text-muted-foreground uppercase text-[9px]">52W High</div><div className="text-foreground">{formatCurrency(snap.high52w)}</div></div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}