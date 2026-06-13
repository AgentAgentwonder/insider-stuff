export interface Trade {
  id: string;
  symbol: string;
  side: "long" | "short";
  entry: number;
  exit?: number;
  size: number;
  openedAt: number;
  closedAt?: number;
  notes?: string;
  pnl?: number;
  pnlPct?: number;
  grade?: "A" | "B" | "C" | "D" | "F";
  plan?: {
    horizon?: "Day" | "Swing" | "Position";
    stop?: number;
    target1?: number;
    target2?: number;
    riskReward?: number;
    accountSize?: number;
    riskPct?: number;
  };
}