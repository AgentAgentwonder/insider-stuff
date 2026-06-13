import { useEffect, useState } from "react";
import { MARKET_SESSIONS } from "@/lib/constants/sessions";
import type { MarketSession } from "@/types/market";

function nowET(): { h: number; m: number; date: Date } {
  const date = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/New_York" }),
  );
  return { h: date.getHours(), m: date.getMinutes(), date };
}
function toMinutes(s: string) {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
}

export function useMarketSession(): {
  session: MarketSession["name"];
  nextTransition: string;
  countdown: string;
} {
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const { h, m } = nowET();
  const cur = h * 60 + m;

  let session: MarketSession["name"] = "Closed";
  let nextStart = 24 * 60;
  let nextName = "Pre-Market";

  for (const s of MARKET_SESSIONS) {
    const a = toMinutes(s.start);
    const b = toMinutes(s.end);
    if (cur >= a && cur < b) {
      session = s.name;
      nextStart = b;
      nextName = "Next";
      break;
    }
    if (cur < a && a < nextStart) {
      nextStart = a;
      nextName = s.name;
    }
  }

  const diff = Math.max(0, nextStart - cur);
  const hh = Math.floor(diff / 60);
  const mm = diff % 60;
  return {
    session,
    nextTransition: nextName,
    countdown: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
  };
}