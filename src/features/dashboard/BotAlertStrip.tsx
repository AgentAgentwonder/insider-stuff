import { Sparkles } from "lucide-react";
export function BotAlertStrip() {
  return (
    <div className="bg-surface border border-border rounded-lg p-4 flex items-center gap-3">
      <Sparkles className="w-4 h-4 text-accent shrink-0" />
      <div className="flex-1">
        <div className="text-xs font-mono text-foreground">Axiom is standing by.</div>
        <div className="text-[10px] text-muted-foreground font-mono mt-0.5">Ask the bot anything from the panel on the right.</div>
      </div>
    </div>
  );
}