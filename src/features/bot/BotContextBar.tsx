import { useBotStore } from "@/stores/botStore";
import { formatPct, pctColor } from "@/lib/utils/format";
export function BotContextBar() {
  const ctx = useBotStore((s) => s.context);
  if (!ctx.ticker) return null;
  return (
    <div className="px-4 py-2 border-b border-border bg-bg/60 flex items-center gap-3 text-[10px] font-mono uppercase tracking-wider">
      <span className="text-muted-foreground">Context</span>
      <span className="text-accent">${ctx.ticker}</span>
      {ctx.price != null && <span className="text-foreground">${ctx.price}</span>}
      {ctx.changePct != null && <span className={pctColor(ctx.changePct)}>{formatPct(ctx.changePct)}</span>}
      <button
        onClick={() => useBotStore.getState().setContext({})}
        className="ml-auto text-muted-foreground hover:text-foreground"
      >
        clear
      </button>
    </div>
  );
}