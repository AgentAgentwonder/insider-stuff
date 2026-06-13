import { Card, CardHeader } from "./Card";
import { EmptyState } from "@/components/shared/EmptyState";
import { CalendarDays } from "lucide-react";
export function EconomicCalendar() {
  return (
    <Card>
      <CardHeader title="Econ Calendar" />
      <EmptyState icon={<CalendarDays className="w-5 h-5" />} title="No events loaded" />
    </Card>
  );
}