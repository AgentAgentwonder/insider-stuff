import { useState } from "react";
import { Send } from "lucide-react";
import { useBotStore } from "@/stores/botStore";

export function BotInput() {
  const [value, setValue] = useState("");
  const send = () => {
    const text = value.trim();
    if (!text) return;
    useBotStore.getState().addMessage({ role: "user", content: text });
    setValue("");
  };
  return (
    <div className="border-t border-border p-3 flex gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && send()}
        placeholder="ask axiom…"
        className="flex-1 bg-bg border border-border rounded px-3 py-2 text-xs font-mono placeholder:text-muted-foreground focus:outline-none focus:border-accent"
      />
      <button
        onClick={send}
        className="px-3 rounded border border-border text-muted-foreground hover:text-accent hover:border-accent"
      >
        <Send className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}