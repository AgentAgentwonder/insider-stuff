import { BOT_QUICK_CHIPS } from "@/lib/constants/bot";
import { useBotStore } from "@/stores/botStore";
export function BotChips() {
  return (
    <div className="px-3 py-2 flex flex-wrap gap-1.5 border-t border-border">
      {BOT_QUICK_CHIPS.map((c) => (
        <button
          key={c}
          onClick={() => useBotStore.getState().addMessage({ role: "user", content: c })}
          className="text-[10px] font-mono px-2 py-1 rounded border border-border text-muted-foreground hover:text-accent hover:border-accent"
        >
          {c}
        </button>
      ))}
    </div>
  );
}