import { BotContextBar } from "./BotContextBar";
import { BotMessages } from "./BotMessages";
import { BotChips } from "./BotChips";
import { BotInput } from "./BotInput";
import { useBot } from "./useBot";
import { Sparkles } from "lucide-react";

export function BotPanel() {
  const { messages } = useBot();
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-accent" />
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-foreground">Axiom</div>
          <div className="text-[10px] text-muted-foreground font-mono">Insider analysis bot</div>
        </div>
      </div>
      <BotContextBar />
      <div className="flex-1 overflow-y-auto terminal-scrollbar px-4 py-3">
        <BotMessages messages={messages} />
      </div>
      <BotChips />
      <BotInput />
    </div>
  );
}