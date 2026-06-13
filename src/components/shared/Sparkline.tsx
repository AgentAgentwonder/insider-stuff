interface Props { data: number[]; width?: number; height?: number; }
export function Sparkline({ data, width = 80, height = 32 }: Props) {
  if (!data?.length) return <span className="text-muted-foreground text-xs">—</span>;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1 || 1);
  const path = data.map((v, i) => {
    const x = i * step;
    const y = height - ((v - min) / range) * height;
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const up = data[data.length - 1] >= data[0];
  const stroke = up ? "var(--success)" : "var(--danger)";
  return (
    <svg width={width} height={height} className="overflow-visible">
      <path d={path} fill="none" stroke={stroke} strokeWidth={1.5} />
    </svg>
  );
}