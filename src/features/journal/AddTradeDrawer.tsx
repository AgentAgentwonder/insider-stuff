import { useState } from "react";
import { X } from "lucide-react";
import { useJournalStore } from "@/stores/journalStore";
import { saveTrade } from "@/lib/api/tauri";
import type { Trade } from "@/types/trade";

export function AddTradeDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({
    symbol: "", side: "long" as "long" | "short",
    entry: 0, exit: 0, size: 100,
    openedAt: new Date().toISOString().slice(0, 10),
    closedAt: new Date().toISOString().slice(0, 10),
    grade: "B" as Trade["grade"], notes: "",
  });
  if (!open) return null;

  const submit = async () => {
    if (!form.symbol.trim() || !form.entry) return;
    const pnl = ((form.exit || form.entry) - form.entry) * form.size * (form.side === "long" ? 1 : -1);
    const pnlPct = ((form.exit - form.entry) / form.entry) * 100 * (form.side === "long" ? 1 : -1);
    const trade = useJournalStore.getState().addTrade({
      symbol: form.symbol.toUpperCase(),
      side: form.side,
      entry: form.entry,
      exit: form.exit || undefined,
      size: form.size,
      openedAt: new Date(form.openedAt).getTime(),
      closedAt: form.closedAt ? new Date(form.closedAt).getTime() : undefined,
      notes: form.notes,
      grade: form.grade,
      pnl: form.exit ? pnl : undefined,
      pnlPct: form.exit ? pnlPct : undefined,
    });
    await saveTrade(trade);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-bg/70 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-md bg-surface border-l border-border p-6 overflow-y-auto terminal-scrollbar">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-mono uppercase tracking-widest">Log Trade</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-4">
          {[
            { k: "symbol", l: "Ticker", t: "text" },
            { k: "entry", l: "Entry $", t: "number" },
            { k: "exit", l: "Exit $", t: "number" },
            { k: "size", l: "Shares", t: "number" },
            { k: "openedAt", l: "Opened", t: "date" },
            { k: "closedAt", l: "Closed", t: "date" },
          ].map((f) => (
            <div key={f.k}>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-1">{f.l}</div>
              <input
                type={f.t}
                value={(form as any)[f.k]}
                onChange={(e) => setForm({ ...form, [f.k]: f.t === "number" ? parseFloat(e.target.value) || 0 : e.target.value })}
                className="w-full bg-bg border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent"
              />
            </div>
          ))}
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-1">Side</div>
            <div className="grid grid-cols-2 gap-1">
              {(["long","short"] as const).map(s => (
                <button key={s} onClick={() => setForm({ ...form, side: s })}
                  className={`px-3 py-2 text-xs font-mono uppercase rounded border ${form.side===s?"border-accent text-accent":"border-border text-muted-foreground"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-1">Grade</div>
            <div className="grid grid-cols-5 gap-1">
              {(["A","B","C","D","F"] as const).map(g => (
                <button key={g} onClick={() => setForm({ ...form, grade: g })}
                  className={`px-3 py-2 text-xs font-mono rounded border ${form.grade===g?"border-accent text-accent":"border-border text-muted-foreground"}`}>{g}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-1">Notes</div>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3}
              className="w-full bg-bg border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent" />
          </div>
          <button onClick={submit}
            className="w-full px-4 py-3 rounded border border-accent text-accent text-xs font-mono uppercase tracking-widest hover:bg-accent hover:text-bg">
            Log Trade
          </button>
        </div>
      </div>
    </div>
  );
}