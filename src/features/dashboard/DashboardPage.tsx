import { PortfolioSummary } from "./PortfolioSummary";
import { TopMovers } from "./TopMovers";
import { MoodIndicator } from "./MoodIndicator";
import { BotAlertStrip } from "./BotAlertStrip";
import { EconomicCalendar } from "./EconomicCalendar";
import { SessionBanner } from "./SessionBanner";

export function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <SessionBanner />
      <PortfolioSummary />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <TopMovers />
          <BotAlertStrip />
        </div>
        <div className="space-y-6">
          <MoodIndicator />
          <EconomicCalendar />
        </div>
      </div>
    </div>
  );
}