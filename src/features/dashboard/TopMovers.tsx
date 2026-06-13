import { Card, CardHeader } from "./Card";
import { EmptyState } from "@/components/shared/EmptyState";
import { TrendingUp } from "lucide-react";

export function TopMovers() {
  return (
    <Card>
      <CardHeader title="Top Movers" subtitle="Largest % moves across the session" />
      <EmptyState
        icon={<TrendingUp className="w-6 h-6" />}
        title="Polygon feed not configured"
        description="Set VITE_POLYGON_API_KEY to stream live equity gainers and losers."
      />
    </Card>
  );
}