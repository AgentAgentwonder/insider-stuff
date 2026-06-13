import { Card, CardHeader } from "./Card";
export function MoodIndicator() {
  return (
    <Card>
      <CardHeader title="Market Mood" />
      <div className="flex flex-col items-center py-4">
        <div className="text-3xl font-mono text-muted-foreground">—</div>
        <div className="text-[10px] text-muted-foreground mt-1 font-mono uppercase tracking-wider">awaiting data</div>
      </div>
    </Card>
  );
}