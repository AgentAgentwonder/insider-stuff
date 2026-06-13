import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppShell } from "@/app/layout/AppShell";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { CryptoPage } from "@/features/crypto/CryptoPage";
import { WatchlistPage } from "@/features/watchlist/WatchlistPage";
import { TradePlannerPage } from "@/features/tradePlanner/TradePlannerPage";
import { JournalPage } from "@/features/journal/JournalPage";
import { AlertsPage } from "@/features/alerts/AlertsPage";
import { IntelligencePage } from "@/features/intelligence/IntelligencePage";
import { SettingsPage } from "@/features/settings/SettingsPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="watchlist" element={<WatchlistPage />} />
          <Route path="crypto" element={<CryptoPage />} />
          <Route path="trade-planner" element={<TradePlannerPage />} />
          <Route path="journal" element={<JournalPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="intelligence" element={<IntelligencePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<AppShell />} />
      </Routes>
    </BrowserRouter>
  );
}