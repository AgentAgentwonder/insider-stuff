import { useState } from "react";
import { Plus } from "lucide-react";
import { useWatchlistStore } from "@/stores/watchlistStore";

export function AddTickerBar() {
  const [val, setVal] = useState("");
  const add = useWatchlistStore((s) => s.add);
  const submit = () => {
    const sym = val.trim().toUpperCase().replace(/[^A-Z0-9.]/g, "");
    if (!sym) return;
    add(sym);
    setVal("");
  };
  return (
    <div className="flex gap-2">
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder="Add ticker… e.g. AAPL"
        maxLength={10}
        className="flex-1 bg-surface border border-border rounded px-3 py-2 text-xs font-mono uppercase placeholder:text-muted-foreground placeholder:normal-case focus:outline-none focus:border-accent"
      />
      <button
        onClick={submit}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-accent text-accent text-xs font-mono uppercase tracking-wider hover:bg-accent hover:text-bg transition-colors"
      >
        <Plus className="w-3.5 h-3.5" /> Add
      </button>
    </div>
  );
}