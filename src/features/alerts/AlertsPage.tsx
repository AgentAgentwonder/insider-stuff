import { useEffect, useState } from "react";
import { Bell, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { useAlertStore } from "@/stores/alertStore";
import { saveAlert, deleteAlert, getAlerts } from "@/lib/api/tauri";
import type { AlertType, AlertCondition } from "@/types/alert";

const TYPE_COLORS: Record<AlertType, string> = {
  price: "var(--accent)",
  volume: "#FFC107",
  earnings: "#A855F7",
  bot: "var(--success)",
};

function TypeBadge({ type }: { type: AlertType }) {
  const color = TYPE_COLORS[type];
  return (
    <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border"
      style={{ color, borderColor: `${color}80`, background: `${color}15` }}>
      {type}
    </span>
  );
}

export function AlertsPage() {
  const alerts = useAlertStore((s) => s.alerts);
  const history = useAlertStore((s) => s.history);
  const setAlerts = useAlertStore((s) => s.setAlerts);
  const add = useAlertStore((s) => s.addAlert);
  const remove = useAlertStore((s) => s.removeAlert);
  const toggle = useAlertStore((s) => s.toggleAlert);

  useEffect(() => { getAlerts().then((a) => a.length && setAlerts(a)); }, [setAlerts]);

  const [form, setForm] = useState({
    symbol: "", type: "price" as AlertType,
    condition: "above" as AlertCondition, value: 0,
  });

  const submit = async () => {
    if (!form.symbol.trim() || !form.value) return;
    const a = add(form);
    await saveAlert(a);
    setForm({ ...form, symbol: "", value: 0 });
  };

  const onRemove = async (id: string) => { await deleteAlert(id); remove(id); };

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-lg font-mono uppercase tracking-widest">Alerts</h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">{alerts.filter(a=>a.enabled).length} armed · {alerts.length} total</p>
      </div>

      <div className="bg-surface border border-border rounded-lg p-4 grid grid-cols-1 md:grid-cols-6 gap-2">
        <input placeholder="Ticker" value={form.symbol} maxLength={10}
          onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
          className="bg-bg border border-border rounded px-3 py-2 text-xs font-mono focus:outline-none focus:border-accent" />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as AlertType })}
          className="bg-bg border border-border rounded px-3 py-2 text-xs font-mono focus:outline-none focus:border-accent">
          <option value="price">Price</option><option value="volume">Volume</option><option value="earnings">Earnings</option><option value="bot">Bot</option>
        </select>
        <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value as AlertCondition })}
          className="bg-bg border border-border rounded px-3 py-2 text-xs font-mono focus:outline-none focus:border-accent">
          <option value="above">Above</option><option value="below">Below</option><option value="spike">Spike</option><option value="proximity">Proximity</option>
        </select>
        <input type="number" placeholder="Value" value={form.value || ""} onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) || 0 })}
          className="bg-bg border border-border rounded px-3 py-2 text-xs font-mono focus:outline-none focus:border-accent md:col-span-2" />
        <button onClick={submit}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-accent text-accent text-xs font-mono uppercase tracking-wider hover:bg-accent hover:text-bg">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>

      {alerts.length === 0 ? (
        <EmptyState icon={<Bell className="w-6 h-6" />} title="No alerts armed" description="Set price triggers to get notified the instant levels break." />
      ) : (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-4 py-2 border-b border-border text-[10px] uppercase tracking-widest text-muted-foreground font-mono">Active</div>
          {alerts.map((a) => (
            <div key={a.id} className="px-4 py-3 border-b border-border/50 last:border-b-0 flex items-center gap-4 text-xs font-mono">
              <span className="text-foreground font-semibold w-16">{a.symbol}</span>
              <TypeBadge type={a.type} />
              <span className="text-muted-foreground capitalize">{a.condition}</span>
              <span className="text-accent">{a.value}</span>
              <div className="ml-auto flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={a.enabled} onChange={() => toggle(a.id)} className="accent-[color:var(--accent)]" />
                  <span className="text-[10px] uppercase text-muted-foreground">{a.enabled ? "on" : "off"}</span>
                </label>
                <button onClick={() => onRemove(a.id)} className="text-muted-foreground hover:text-[color:var(--danger)]"><Trash2 className="w-3 h-3" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div>
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono mb-2">Recent triggers</div>
        {history.length === 0 ? (
          <div className="text-xs text-muted-foreground font-mono italic">No triggers yet.</div>
        ) : (
          <div className="bg-surface border border-border rounded-lg overflow-hidden">
            {history.map((e) => (
              <div key={e.id} className="px-4 py-2 border-b border-border/50 last:border-b-0 flex items-center gap-3 text-xs font-mono">
                <span className="text-muted-foreground text-[10px] w-32">{new Date(e.triggeredAt).toLocaleString()}</span>
                <span className="text-foreground font-semibold w-16">{e.symbol}</span>
                <TypeBadge type={e.type} />
                <span className="text-muted-foreground">{e.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}