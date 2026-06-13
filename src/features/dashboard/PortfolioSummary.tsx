import { Card } from "./Card";
import { formatCurrency, formatPct, pctColor } from "@/lib/utils/format";

const STATS = [
  { label: "Equity", value: 0, changePct: null },
  { label: "Day P&L", value: 0, changePct: null },
  { label: "Buying Power", value: 0, changePct: null },
  { label: "Open Positions", value: 0, changePct: null, raw: true },
];

export function PortfolioSummary() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {STATS.map((s) => (
        <Card key={s.label}>
          <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{s.label}</div>
          <div className="mt-2 text-xl font-mono text-foreground">
            {s.raw ? s.value : formatCurrency(s.value)}
          </div>
          <div className={`text-[10px] font-mono mt-1 ${pctColor(s.changePct)}`}>
            {formatPct(s.changePct)}
          </div>
        </Card>
      ))}
    </div>
  );
}