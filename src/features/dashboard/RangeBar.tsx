interface Props { low: number; high: number; price: number; }
export function RangeBar({ low, high, price }: Props) {
  const pct = high === low ? 50 : ((price - low) / (high - low)) * 100;
  return (
    <div className="w-24 h-1 bg-surface-hover rounded-full relative">
      <div className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-accent" style={{ left: `${Math.max(0, Math.min(100, pct))}%`, transform: "translate(-50%, -50%)" }} />
    </div>
  );
}