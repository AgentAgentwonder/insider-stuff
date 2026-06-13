import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { BotRail } from "./BotRail";

export function AppShell() {
  return (
    <div className="flex h-screen w-screen bg-bg text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto terminal-scrollbar">
          <Outlet />
        </main>
      </div>
      <BotRail />
    </div>
  );
}