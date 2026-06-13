import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Eye, Bitcoin, LineChart, BookOpen, Bell, Brain, Settings,
} from "lucide-react";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/watchlist", label: "Watchlist", icon: Eye },
  { to: "/crypto", label: "Crypto", icon: Bitcoin },
  { to: "/trade-planner", label: "Trade Planner", icon: LineChart },
  { to: "/journal", label: "Journal", icon: BookOpen },
  { to: "/alerts", label: "Alerts", icon: Bell },
  { to: "/intelligence", label: "Intelligence", icon: Brain },
];

export function Sidebar() {
  return (
    <aside className="w-56 shrink-0 border-r border-border bg-surface flex flex-col">
      <div className="px-5 py-5 border-b border-border">
        <div className="font-mono text-sm font-bold tracking-widest text-foreground">
          INSIDER<span className="text-accent">EDGE</span>
        </div>
        <div className="text-[10px] text-muted-foreground font-mono mt-0.5 uppercase tracking-wider">
          Terminal v0.1
        </div>
      </div>
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded text-xs font-mono uppercase tracking-wider transition-colors ${
                isActive
                  ? "bg-surface-hover text-accent border-l-2 border-accent"
                  : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-border space-y-1">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded text-xs font-mono uppercase tracking-wider transition-colors ${
              isActive
                ? "bg-surface-hover text-accent border-l-2 border-accent"
                : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            }`
          }
        >
          <Settings className="w-4 h-4" />
          Settings
        </NavLink>
        <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground px-3 py-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--success)]" style={{ animation: "pulse-dot 2s infinite" }} />
          LIVE FEED
        </div>
      </div>
    </aside>
  );
}