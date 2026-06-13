import { useMarketSession } from "@/lib/utils/session";
export function SessionBanner() {
  const { session, countdown, nextTransition } = useMarketSession();
  return (
    <div className="flex items-center justify-between bg-surface border border-border rounded-lg px-4 py-3">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Session</div>
        <div className="text-lg font-mono text-foreground">{session}</div>
      </div>
      <div className="text-right">
        <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{nextTransition} in</div>
        <div className="text-lg font-mono text-accent">{countdown}</div>
      </div>
    </div>
  );
}