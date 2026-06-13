import { Search } from "lucide-react";
import { useMarketSession } from "@/lib/utils/session";

export function TopBar() {
  const { session, countdown, nextTransition } = useMarketSession();
  const sessionColor =
    session === "Closed" || session === "After-Hours"
      ? "text-muted-foreground"
      : "text-[color:var(--success)]";

  return (
    <header className="h-14 border-b border-border bg-surface flex items-center px-4 gap-4 shrink-0">
      <div className="flex-1 max-w-md relative">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="search ticker, crypto, news…"
          className="w-full bg-bg border border-border rounded pl-9 pr-3 py-1.5 text-xs font-mono placeholder:text-muted-foreground focus:outline-none focus:border-accent"
        />
      </div>
      <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-bg border border-border">
        <span className={`text-[10px] font-mono uppercase tracking-wider ${sessionColor}`}>● {session}</span>
        <span className="text-[10px] text-muted-foreground font-mono">→ {nextTransition} in</span>
        <span className="text-xs font-mono text-foreground">{countdown}</span>
      </div>
      <div className="w-8 h-8 rounded-full bg-surface-hover border border-border flex items-center justify-center text-xs font-mono text-accent">
        IE
      </div>
    </header>
  );
}