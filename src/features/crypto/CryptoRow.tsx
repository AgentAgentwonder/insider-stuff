import type { CryptoToken } from "@/types/crypto";
import { Sparkline } from "@/components/shared/Sparkline";
import { formatAbbreviated, formatCurrency, formatPct, pctColor } from "@/lib/utils/format";
import { useBotStore } from "@/stores/botStore";
import { Sparkles } from "lucide-react";

export function CryptoRow({ token }: { token: CryptoToken }) {
  const askAxiom = () => {
    useBotStore.getState().setContext({
      ticker: token.symbol,
      asset: "crypto",
      price: token.price,
      changePct: token.change24h,
    });
    useBotStore.getState().addMessage({
      role: "user",
      ticker: token.symbol,
      content: `Give me an insider breakdown on $${token.symbol} — what's driving the move and is this worth trading right now?`,
    });
    useBotStore.getState().toggle(true);
  };

  return (
    <tr className="border-b border-border/50 hover:bg-surface-hover/40 transition-colors">
      <td className="px-3 py-2.5 text-muted-foreground">{token.rank}</td>
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-2">
          <img src={token.image} alt="" className="w-5 h-5 rounded-full" loading="lazy" />
          <div>
            <div className="text-foreground">{token.name}</div>
            <div className="text-[10px] text-muted-foreground">{token.symbol}</div>
          </div>
        </div>
      </td>
      <td className="px-3 py-2.5">{token.isTrending ? "🔥" : ""}</td>
      <td className="px-3 py-2.5 text-right text-foreground">{formatCurrency(token.price, token.price < 1 ? 4 : 2)}</td>
      <td className={`px-3 py-2.5 text-right ${pctColor(token.change1h)}`}>{formatPct(token.change1h)}</td>
      <td className={`px-3 py-2.5 text-right ${pctColor(token.change24h)}`}>{formatPct(token.change24h)}</td>
      <td className={`px-3 py-2.5 text-right ${pctColor(token.change7d)}`}>{formatPct(token.change7d)}</td>
      <td className="px-3 py-2.5 text-right text-muted-foreground">${formatAbbreviated(token.volume24h)}</td>
      <td className="px-3 py-2.5 text-right text-muted-foreground">${formatAbbreviated(token.marketCap)}</td>
      <td className="px-3 py-2.5"><Sparkline data={token.sparkline7d} /></td>
      <td className="px-3 py-2.5 text-right">
        <button
          onClick={askAxiom}
          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border text-[10px] uppercase tracking-wider text-muted-foreground hover:text-accent hover:border-accent transition-colors"
        >
          <Sparkles className="w-3 h-3" />
          Ask Axiom
        </button>
      </td>
    </tr>
  );
}