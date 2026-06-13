import { useState, useEffect } from "react";
import { Settings, Save, Key, DollarSign, Target } from "lucide-react";
import { toast } from "sonner";
import { getConfig, setConfig } from "@/lib/api/tauri";

type TradingStyle = "Day" | "Swing" | "Position";

export function SettingsPage() {
  const [anthropicKey, setAnthropicKey] = useState("");
  const [polygonKey, setPolygonKey] = useState("");
  const [accountSize, setAccountSize] = useState(25000);
  const [tradingStyle, setTradingStyle] = useState<TradingStyle>("Swing");
  const [riskTolerance, setRiskTolerance] = useState(3);

  useEffect(() => {
    const loadConfig = async () => {
      const anthropic = await getConfig("anthropic_key");
      const polygon = await getConfig("polygon_key");
      const size = await getConfig("account_size");
      const style = await getConfig("trading_style");
      const risk = await getConfig("risk_tolerance");

      if (anthropic) setAnthropicKey(anthropic);
      if (polygon) setPolygonKey(polygon);
      if (size) setAccountSize(parseInt(size));
      if (style) setTradingStyle(style as TradingStyle);
      if (risk) setRiskTolerance(parseInt(risk));
    };
    loadConfig();
  }, []);

  const handleSave = async () => {
    await setConfig("anthropic_key", anthropicKey);
    await setConfig("polygon_key", polygonKey);
    await setConfig("account_size", accountSize.toString());
    await setConfig("trading_style", tradingStyle);
    await setConfig("risk_tolerance", riskTolerance.toString());
    toast.success("Settings saved successfully");
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-lg font-mono uppercase tracking-widest text-foreground flex items-center gap-2">
          <Settings className="w-4 h-4 text-accent" /> Settings
        </h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">Configure API keys and trading preferences</p>
      </div>

      <div className="bg-surface border border-border rounded-lg p-5 space-y-6">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono flex items-center gap-2">
          <Key className="w-3 h-3" /> API Keys
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono block mb-2">
              Anthropic API Key (Claude)
            </label>
            <input
              type="password"
              value={anthropicKey}
              onChange={(e) => setAnthropicKey(e.target.value)}
              placeholder="sk-ant-..."
              className="w-full bg-bg border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono block mb-2">
              Polygon.io API Key
            </label>
            <input
              type="password"
              value={polygonKey}
              onChange={(e) => setPolygonKey(e.target.value)}
              placeholder="Your Polygon.io API key"
              className="w-full bg-bg border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent"
            />
          </div>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-5 space-y-6">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono flex items-center gap-2">
          <DollarSign className="w-3 h-3" /> Account
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono block mb-2">
            Account Size ($)
          </label>
          <input
            type="number"
            min={0}
            value={accountSize}
            onChange={(e) => setAccountSize(Math.max(0, parseInt(e.target.value) || 0))}
            className="w-full bg-bg border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-5 space-y-6">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono flex items-center gap-2">
          <Target className="w-3 h-3" /> Trading Preferences
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono block mb-2">
              Trading Style
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["Day", "Swing", "Position"] as TradingStyle[]).map((style) => (
                <button
                  key={style}
                  onClick={() => setTradingStyle(style)}
                  className={`px-3 py-2 text-xs font-mono uppercase rounded border transition-colors ${
                    tradingStyle === style
                      ? "bg-accent/10 border-accent text-accent"
                      : "border-border text-muted-foreground hover:border-accent hover:text-foreground"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono block mb-2">
              Risk Tolerance: {riskTolerance}/10
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={riskTolerance}
              onChange={(e) => setRiskTolerance(parseInt(e.target.value))}
              className="w-full accent-[color:var(--accent)]"
            />
            <div className="flex justify-between text-[9px] text-muted-foreground font-mono mt-1">
              <span>Conservative</span>
              <span>Aggressive</span>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        className="w-full md:w-auto inline-flex items-center gap-2 px-6 py-3 rounded border border-accent text-accent text-xs font-mono uppercase tracking-widest hover:bg-accent hover:text-bg transition-colors"
      >
        <Save className="w-4 h-4" /> Save Settings
      </button>
    </div>
  );
}
