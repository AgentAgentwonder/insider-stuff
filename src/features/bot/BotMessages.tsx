import type { BotMessage } from "@/types/bot";
import { EmptyState } from "@/components/shared/EmptyState";
import { Sparkles } from "lucide-react";

export function BotMessages({ messages }: { messages: BotMessage[] }) {
  if (!messages.length) {
    return (
      <EmptyState
        icon={<Sparkles className="w-5 h-5" />}
        title="Ask Axiom anything"
        description="Click 'Ask Axiom' on any crypto row, or type below."
      />
    );
  }
  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <div key={m.id} className={m.role === "user" ? "ml-6" : "mr-6"}>
          <div
            className={`text-[10px] font-mono uppercase tracking-wider mb-1 ${
              m.role === "user" ? "text-right text-muted-foreground" : "text-accent"
            }`}
          >
            {m.role === "user" ? "You" : "Axiom"}
            {m.ticker ? ` · ${m.ticker}` : ""}
          </div>
          <div
            className={`text-xs font-mono leading-relaxed p-3 rounded border ${
              m.role === "user"
                ? "bg-surface-hover border-border text-foreground"
                : "bg-bg border-accent/30 text-foreground"
            }`}
          >
            {m.content}
          </div>
        </div>
      ))}
    </div>
  );
}