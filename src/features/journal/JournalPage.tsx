import { Fragment, useMemo, useState } from "react";
import { BookOpen, Plus, ChevronRight, Sparkles, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { useJournalStore } from "@/stores/journalStore";
import { useBotStore } from "@/stores/botStore";
import { formatCurrency, formatPct, pctColor } from "@/lib/utils/format";
import { AddTradeDrawer } from "./AddTradeDrawer";
import type { Trade } from "@/types/trade";
import { deleteTrade } from "@/lib/api/tauri";

export function JournalPage() {
  const trades = useJournalStore((s) => s.trades);
  const removeTrade = useJournalStore((s) => s.removeTrade);
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filters, setFilters] = useState({ symbol: "", side: "all" as "all"|"long"|"short", grade: "all" as "all"|Trade["grade"], from: "", to: "" });

  const filtered = useMemo(() => trades.filter((t) => {
    if (filters.symbol && !t.symbol.toLowerCase().includes(filters.symbol.toLowerCase())) return false;
    if (filters.side !== "all" && t.side !== filters.side) return false;
    if (filters.grade !== "all" && t.grade !== filters.grade) return false;
    if (filters.from && t.openedAt < new Date(filters.from).getTime()) return false;
    if (filters.to && t.openedAt > new Date(filters.to).getTime() + 86400000) return false;
    return true;
  }), [trades, filters]);

  const stats = useMemo(() => {
    const closed = trades.filter((t) => t.pnl != null);
    const wins = closed.filter((t) => (t.pnl ?? 0) > 0);
    const losses = closed.filter((t) => (t.pnl ?? 0) < 0);
    const winRate = closed.length ? (wins.length / closed.length) * 100 : 0;
    const avgWin = wins.length ? wins.reduce((s, t) => s + (t.pnl ?? 0), 0) / wins.length : 0;
    const avgLoss = losses.length ? losses.reduce((s, t) => s + (t.pnl ?? 0), 0) / losses.length : 0;
    const total = closed.reduce((s, t) => s + (t.pnl ?? 0), 0);
    const best = closed.reduce((m, t) => ((t.pnl ?? 0) > (m?.pnl ?? -Infinity) ? t : m), null as Trade | null);
    return { winRate, avgWin, avgLoss, total, best };
  }, [trades]);

  const weekly = useMemo(() => {
    const buckets = Array(8).fill(0);
    const now = Date.now();
    trades.forEach((t) => {
      if (t.pnl == null) return;
      const weeksAgo = Math.floor((now - (t.closedAt ?? t.openedAt)) / (7 * 86400000));
      if (weeksAgo >= 0 && weeksAgo < 8) buckets[7 - weeksAgo] += t.pnl;
    });
    return buckets;
  }, [trades]);

  const askDebrief = (t: Trade) => {
    useBotStore.getState().setContext({ ticker: t.symbol, asset: "stock", price: t.exit ?? t.entry });
    useBotStore.getState().addMessage({
      role: "user", ticker: t.symbol,
      content: `Debrief this trade: ${t.symbol} ${t.side.toUpperCase()} ${t.size} sh @ $${t.entry}${t.exit ? ` → $${t.exit}` : ""}. P&L: ${t.pnl != null ? formatCurrency(t.pnl) : "open"}. What did I do right or wrong?`,
    });
    useBotStore.getState().toggle(true);
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-mono uppercase tracking-widest">Journal</h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">{trades.length} trades logged</p>
        </div>
        <button onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-accent text-accent text-xs font-mono uppercase tracking-wider hover:bg-accent hover:text-bg">
          <Plus className="w-3.5 h-3.5" /> Add Trade
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard label="Win Rate" value={`${stats.winRate.toFixed(1)}%`} />
        <StatCard label="Avg Win" value={formatCurrency(stats.avgWin)} color="success" />
        <StatCard label="Avg Loss" value={formatCurrency(stats.avgLoss)} color="danger" />
        <StatCard label="Total P&L" value={formatCurrency(stats.total)} color={stats.total >= 0 ? "success" : "danger"} />
        <StatCard label="Best Trade" value={stats.best ? `${stats.best.symbol} ${formatCurrency(stats.best.pnl ?? 0)}` : "—"} />
      </div>

      <div className="bg-surface border border-border rounded-lg p-4">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-3">Weekly P&L · last 8 weeks</div>
        <WeeklyBars data={weekly} />
      </div>

      <div className="bg-surface border border-border rounded-lg p-3 grid grid-cols-2 md:grid-cols-5 gap-2">
        <input placeholder="Ticker filter" value={filters.symbol} onChange={(e) => setFilters({ ...filters, symbol: e.target.value })} className="bg-bg border border-border rounded px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent" />
        <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className="bg-bg border border-border rounded px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent" />
        <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className="bg-bg border border-border rounded px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent" />
        <select value={filters.side} onChange={(e) => setFilters({ ...filters, side: e.target.value as any })} className="bg-bg border border-border rounded px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent">
          <option value="all">All sides</option><option value="long">Long</option><option value="short">Short</option>
        </select>
        <select value={filters.grade ?? "all"} onChange={(e) => setFilters({ ...filters, grade: e.target.value as any })} className="bg-bg border border-border rounded px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent">
          <option value="all">All grades</option>{["A","B","C","D","F"].map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {trades.length === 0 ? (
        <EmptyState icon={<BookOpen className="w-6 h-6" />} title="No trades logged" description="Log a trade to start building your weekly P&L curve." />
      ) : (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <table className="w-full text-xs font-mono">
            <thead className="bg-bg/50 border-b border-border">
              <tr>
                {["Date","Ticker","Side","Entry","Exit","Shares","P&L","P&L%","Grade","Notes",""].map(h => (
                  <th key={h} className="px-3 py-2.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <Fragment key={t.id}>
                  <tr onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
                    className="border-b border-border/50 hover:bg-surface-hover/40 cursor-pointer">
                    <td className="px-3 py-2.5 text-muted-foreground">
                      <ChevronRight className={`w-3 h-3 inline transition-transform ${expandedId===t.id?"rotate-90":""}`} /> {new Date(t.openedAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2.5 text-foreground font-semibold">{t.symbol}</td>
                    <td className={`px-3 py-2.5 uppercase ${t.side==="long"?"text-[color:var(--success)]":"text-[color:var(--danger)]"}`}>{t.side}</td>
                    <td className="px-3 py-2.5">{formatCurrency(t.entry)}</td>
                    <td className="px-3 py-2.5">{t.exit ? formatCurrency(t.exit) : "—"}</td>
                    <td className="px-3 py-2.5">{t.size}</td>
                    <td className={`px-3 py-2.5 ${pctColor(t.pnl)}`}>{t.pnl != null ? formatCurrency(t.pnl) : "—"}</td>
                    <td className={`px-3 py-2.5 ${pctColor(t.pnlPct)}`}>{formatPct(t.pnlPct)}</td>
                    <td className="px-3 py-2.5">{t.grade ?? "—"}</td>
                    <td className="px-3 py-2.5 text-muted-foreground truncate max-w-[160px]">{t.notes ?? ""}</td>
                    <td className="px-3 py-2.5"><button onClick={(e)=>{e.stopPropagation(); deleteTrade(t.id); removeTrade(t.id);}} className="text-muted-foreground hover:text-[color:var(--danger)]"><Trash2 className="w-3 h-3" /></button></td>
                  </tr>
                  {expandedId === t.id && (
                    <tr className="bg-bg/40 border-b border-border/50">
                      <td colSpan={11} className="px-6 py-4 space-y-3">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px]">
                          <KV k="Opened" v={new Date(t.openedAt).toLocaleString()} />
                          <KV k="Closed" v={t.closedAt ? new Date(t.closedAt).toLocaleString() : "open"} />
                          <KV k="Plan stop" v={t.plan?.stop ? formatCurrency(t.plan.stop) : "—"} />
                          <KV k="Plan target" v={t.plan?.target1 ? formatCurrency(t.plan.target1) : "—"} />
                        </div>
                        {t.notes && <div className="text-[11px] text-muted-foreground font-mono whitespace-pre-wrap">{t.notes}</div>}
                        <button onClick={() => askDebrief(t)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-accent text-accent text-[10px] uppercase tracking-wider font-mono hover:bg-accent hover:text-bg">
                          <Sparkles className="w-3 h-3" /> Get Axiom Debrief
                        </button>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AddTradeDrawer open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color?: "success"|"danger" }) {
  const c = color === "success" ? "text-[color:var(--success)]" : color === "danger" ? "text-[color:var(--danger)]" : "text-foreground";
  return (
    <div className="bg-surface border border-border rounded-lg p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{label}</div>
      <div className={`text-base font-mono mt-1 ${c}`}>{value}</div>
    </div>
  );
}
function KV({ k, v }: { k: string; v: string }) {
  return <div><div className="text-[9px] uppercase text-muted-foreground font-mono">{k}</div><div className="text-foreground font-mono">{v}</div></div>;
}
function WeeklyBars({ data }: { data: number[] }) {
  const max = Math.max(1, ...data.map((v) => Math.abs(v)));
  return (
    <div className="flex items-end gap-2 h-24">
      {data.map((v, i) => {
        const h = (Math.abs(v) / max) * 100;
        const up = v >= 0;
        return (
          <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
            <div className="w-full rounded-t" style={{ height: `${h}%`, background: up ? "var(--success)" : "var(--danger)" }} />
            <div className="text-[9px] text-muted-foreground font-mono mt-1">W-{7-i}</div>
          </div>
        );
      })}
    </div>
  );
}