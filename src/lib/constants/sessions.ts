import type { MarketSession } from "@/types/market";

export const MARKET_SESSIONS: MarketSession[] = [
  { name: "Pre-Market", start: "04:00", end: "09:30" },
  { name: "Open", start: "09:30", end: "11:30" },
  { name: "Lunch", start: "11:30", end: "14:00" },
  { name: "Power Hour", start: "14:00", end: "16:00" },
  { name: "After-Hours", start: "16:00", end: "20:00" },
];