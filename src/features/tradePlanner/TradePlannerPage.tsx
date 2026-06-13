import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Sparkles, BookmarkPlus } from "lucide-react";
import { useMarketStore } from "@/stores/marketStore";
import { useBotStore } from "@/stores/botStore";
import { useJournalStore } from "@/stores/journalStore";
import { getTickerSnapshot } from "@/lib/api/snapshot";
import { formatCurrency } from "@/lib/utils/format";
import { saveTrade } from "@/lib/api/tauri";

type Horizon = "Day" | "Swing" | "Position";
type Side = "long" | "short";

interface ParsedPlan {
  entry?: string;
  stop?: number;
  target1?: number;
  target2?: number;
  rr?: number;
}

function parseBotPlan(text: string): ParsedPlan {
  const num = (re: RegExp) => {
    const m = text.match(re);
    return m ? parseFloat(m[1].replace(/,/g, "")) : undefined;
  };
  return {
    entry: text.match(/entry[^$\n:]*[: ]\s*\$?([\d,.\-– ]+)/i)?.[1]?.trim(),
    stop: num(/stop[^$\n:]*[: ]\s*\$?([\d,.]+)/i),
    target1: num(/target\s*1[^$\n:]*[: ]\s*\$?([\d,.]+)/i),
    target2: num(/target\s*2[^$\n:]*[: ]\s*\$?([\d,.]+)/i),
    rr: num(/r(?:isk)?[\/: ]r(?:eward)?[^\d]*([\d.]+)/i),
  };
}

export function TradePlannerPage() {
  const [ticker, setTicker] = useState("");
  const [side, setSide] = useState<Side>("long");
  const [shares, setShares] = useState(100);
  const [horizon, setHorizon] = useState<Horizon>("Swing");
  const [accountSize, setAccountSize] = useState(25000);
  const [riskPct, setRiskPct] = useState(1);

  const tickers = useMarketStore((s) => s.tickers);
  const upsertTicker = useMarketStore((s) => s.upsertTicker);
  const snap = tickers[ticker.toUpperCase()];

  useEffect(() => {
    const sym = ticker.trim().toUpperCase();
    if (sym.length >= 1 && !tickers[sym]) {
      getTickerSnapshot(sym).then(upsertTicker).catch(() => {});
    }
  }, [ticker, tickers, upsertTicker]);

  const maxRiskDollars = (accountSize * riskPct) / 100;
  const stopDistance = snap ? snap.price * 0.02 : 1;
  const maxShares = Math.floor(maxRiskDollars / Math.max(0.01, stopDistance));

  const earningsRisk = snap?.earningsInDays != null && snap.earningsInDays <= 5;

  const messages = useBotStore((s) => s.messages);
  const [submittedAt, setSubmittedAt] = useState<number | null>(null);
  const lastBot = useMemo(() => {
    if (!submittedAt) return null;
    return [...messages].reverse().find((m) => m.role === "assistant" && m.createdAt > submittedAt) ?? null;
  }, [messages, submittedAt]);
  const parsed = useMemo(() => (lastBot ? parseBotPlan(lastBot.content) : null), [lastBot]);

  const submit = () => {
    if (!ticker.trim()) return;
    const sym = ticker.toUpperCase();
    const msg = [
      `Pressure-test this plan for ${sym}:`,
      `• Side: ${side.toUpperCase()}`,
      `• Shares: ${shares}`,
      `• Horizon: ${horizon}`,
      `• Account: ${formatCurrency(accountSize)} | Risk: ${riskPct}% (${formatCurrency(maxRiskDollars)})`,
      snap ? `• Current price: ${formatCurrency(snap.price)}` : "",
      "",
      "Return: Entry Zone, Stop Loss, Target 1, Target 2, Risk/Reward Ratio.",
    ].filter(Boolean).join("\n");
    useBotStore.getState().setContext({
      ticker: sym, asset: "stock", price: snap?.price, changePct: snap?.change24h,
    });
    useBotStore.getState().addMessage({ role: "user", content: msg, ticker: sym });
    useBotStore.getState().toggle(true);
    setSubmittedAt(Date.now());
  };

  const saveToJournal = async () => {
    if (!ticker.trim() || !snap) return;
    const trade = useJournalStore.getState().addTrade({
      symbol: ticker.toUpperCase(),
      side,
      entry: snap.price,
      size: shares,
      openedAt: Date.now(),
      notes: lastBot?.content ?? "",
      plan: {
        horizon,
        stop: parsed?.stop,
        target1: parsed?.target1,
        target2: parsed?.target2,
        riskReward: parsed?.rr,
        accountSize,
        riskPct,
      },
    });
    await saveTrade(trade);
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-lg font-mono uppercase tracking-widest text-foreground">Trade Planner</h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">Build a setup. Axiom pressure-tests it.</p>
      </div>

      <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Field label="Ticker">
            <input
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              maxLength={10}
              placeholder="AAPL"
              className="w-full bg-bg border border-border rounded px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:border-accent"
            />
          </Field>
          <Field label="Side">
            <div className="grid grid-cols-2 gap-1">
              {(["long", "short"] as Side[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSide(s)}
                  className={`px-3 py-2 text-xs font-mono uppercase rounded border transition-colors ${
                    side === s
                      ? s === "long"
                        ? "bg-[color:var(--success)]/10 border-[color:var(--success)] text-[color:var(--success)]"
                        : "bg-[color:var(--danger)]/10 border-[color:var(--danger)] text-[color:var(--danger)]"
                      : "border-border text-muted-foreground hover:border-accent"
                  }`}
                >{s}</button>
              ))}
            </div>
          </Field>
          <Field label="Shares">
            <input
              type="number" min={1} value={shares}
              onChange={(e) => setShares(Math.max(1, parseInt(e.target.value) || 0))}
              className="w-full bg-bg border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent"
            />
          </Field>
          <Field label="Horizon">
            <select
              value={horizon}
              onChange={(e) => setHorizon(e.target.value as Horizon)}
              className="w-full bg-bg border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent"
            >
              <option>Day</option><option>Swing</option><option>Position</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono">Position Sizer</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Account Size ($)">
            <input
              type="number" min={0} value={accountSize}
              onChange={(e) => setAccountSize(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-bg border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent"
            />
          </Field>
          <Field label={`Risk per trade: ${riskPct.toFixed(2)}%`}>
            <input
              type="range" min={0.1} max={5} step={0.1} value={riskPct}
              onChange={(e) => setRiskPct(parseFloat(e.target.value))}
              className="w-full accent-[color:var(--accent)]"
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
          <Stat label="Max $ Risk" value={formatCurrency(maxRiskDollars)} />
          <Stat label="Max Shares (2% stop)" value={maxShares.toLocaleString()} />
        </div>
      </div>

      {earningsRisk && (
        <div className="flex items-center gap-3 p-4 rounded-lg border border-[color:var(--danger)] bg-[color:var(--danger)]/10">
          <AlertTriangle className="w-5 h-5 text-[color:var(--danger)]" />
          <div className="text-sm font-mono text-foreground">
            ⚠ EARNINGS RISK: {ticker.toUpperCase()} reports in {snap?.earningsInDays} day{snap?.earningsInDays === 1 ? "" : "s"}
          </div>
        </div>
      )}

      <button
        onClick={submit}
        disabled={!ticker.trim()}
        className="w-full md:w-auto inline-flex items-center gap-2 px-6 py-3 rounded border border-accent text-accent text-xs font-mono uppercase tracking-widest hover:bg-accent hover:text-bg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <Sparkles className="w-4 h-4" /> Pressure-Test With Axiom
      </button>

      {submittedAt && (
        <div className="bg-surface border border-accent/40 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-[10px] uppercase tracking-widest text-accent font-mono flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> Axiom Plan · {ticker.toUpperCase()}
            </div>
            <button
              onClick={saveToJournal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-[10px] uppercase tracking-wider text-muted-foreground hover:text-accent hover:border-accent"
            >
              <BookmarkPlus className="w-3 h-3" /> Save to Journal
            </button>
          </div>
          {!lastBot ? (
            <div className="text-xs text-muted-foreground font-mono animate-pulse">Axiom is thinking…</div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <PlanCell label="Entry" value={parsed?.entry ?? "—"} />
                <PlanCell label="Stop Loss" value={parsed?.stop ? formatCurrency(parsed.stop) : "—"} />
                <PlanCell label="Target 1" value={parsed?.target1 ? formatCurrency(parsed.target1) : "—"} />
                <PlanCell label="Target 2" value={parsed?.target2 ? formatCurrency(parsed.target2) : "—"} />
                <PlanCell label="R/R" value={parsed?.rr ? `${parsed.rr.toFixed(2)}` : "—"} />
              </div>
              <pre className="text-[11px] text-muted-foreground font-mono whitespace-pre-wrap pt-2 border-t border-border">{lastBot.content}</pre>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{label}</div>
      {children}
    </div>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{label}</div>
      <div className="text-base font-mono text-accent mt-1">{value}</div>
    </div>
  );
}
function PlanCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-bg border border-border rounded p-3">
      <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">{label}</div>
      <div className="text-sm font-mono text-foreground mt-1">{value}</div>
    </div>
  );
}