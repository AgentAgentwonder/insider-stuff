import type { Mover, TickerSnapshot } from "@/types/market";
import { useMarketStore } from "@/stores/marketStore";
import { getConfig } from "@/lib/api/tauri";
import { invoke } from "@tauri-apps/api/core";

const POLYGON_API_URL = "https://api.polygon.io";
const WS_URL = "wss://socket.polygon.io/stocks";

// Check if running in Tauri environment
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

async function getApiKey(): Promise<string> {
  const apiKey = await getConfig("polygon_key");
  if (!apiKey) {
    throw new Error("Polygon API key not found. Please add your Polygon.io API key in Settings.");
  }
  return apiKey;
}

async function polygonFetch(endpoint: string): Promise<any> {
  try {
    const apiKey = await getApiKey();
    
    if (isTauri) {
      const responseText = await invoke<string>("http_get", {
        url: `${POLYGON_API_URL}${endpoint}?apiKey=${apiKey}`,
        headers: [["Accept", "application/json"]],
      });
      return JSON.parse(responseText);
    } else {
      // Fallback to browser fetch (will have CORS)
      const response = await fetch(`${POLYGON_API_URL}${endpoint}?apiKey=${apiKey}`, {
        headers: {
          "Accept": "application/json",
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Polygon API error: ${response.status} - ${error}`);
      }

      return await response.json();
    }
  } catch (error: any) {
    throw new Error(`Polygon API error: ${error.message}`);
  }
}

export async function getTickerSnapshot(symbol: string): Promise<TickerSnapshot> {
  const data = await polygonFetch(`/v2/snapshot/locale/us/markets/stocks/tickers/${symbol.toUpperCase()}`);

  if (!data.ticker) {
    throw new Error(`Ticker ${symbol} not found`);
  }

  const ticker = data.ticker;
  const details = ticker.tickerDetails || {};
  const day = ticker.day || {};
  const prevDay = ticker.prevDay || {};
  const min = ticker.min || {};
  const quote = ticker.quote || {};

  return {
    symbol: ticker.ticker,
    name: details.name || ticker.ticker,
    rank: undefined,
    price: day.c || quote.p || 0,
    change1h: 0, // Polygon doesn't provide 1h change in snapshot
    change24h: day.c && prevDay.c ? ((day.c - prevDay.c) / prevDay.c) * 100 : 0,
    volume: day.v || 0,
    avgVolume: details.averageDailyVolume || 0,
    low52w: min?.low || 0,
    high52w: min?.high || 0,
    sparkline: [], // Would need separate call for intraday data
    earningsInDays: details.nextEarningsDate ? calculateEarningsDays(details.nextEarningsDate) : null,
    fetchedAt: Date.now(),
  };
}

export async function getTopGainers(): Promise<Mover[]> {
  const data = await polygonFetch("/v2/snapshot/locale/us/markets/stocks/gainers");
  return (data.tickers || []).slice(0, 10).map((t: any) => ({
    symbol: t.ticker,
    name: t.tickerDetails?.name || t.ticker,
    price: t.day?.c || 0,
    changePct: t.day?.c && t.prevDay?.c ? ((t.day.c - t.prevDay.c) / t.prevDay.c) * 100 : 0,
    rangeLow: t.min?.low || 0,
    rangeHigh: t.min?.high || 0,
  }));
}

export async function getTopLosers(): Promise<Mover[]> {
  const data = await polygonFetch("/v2/snapshot/locale/us/markets/stocks/losers");
  return (data.tickers || []).slice(0, 10).map((t: any) => ({
    symbol: t.ticker,
    name: t.tickerDetails?.name || t.ticker,
    price: t.day?.c || 0,
    changePct: t.day?.c && t.prevDay?.c ? ((t.day.c - t.prevDay.c) / t.prevDay.c) * 100 : 0,
    rangeLow: t.min?.low || 0,
    rangeHigh: t.min?.high || 0,
  }));
}

export async function getQuote(symbol: string): Promise<Mover> {
  const snapshot = await getTickerSnapshot(symbol);
  return {
    symbol: snapshot.symbol,
    name: snapshot.name,
    price: snapshot.price,
    changePct: snapshot.change24h,
    rangeLow: snapshot.low52w,
    rangeHigh: snapshot.high52w,
  };
}

export async function getEarningsCalendar(symbols: string[]): Promise<any[]> {
  // Polygon's dividends endpoint - using as earnings proxy
  // Real implementation would use /v3/reference/earnings if available
  const results = await Promise.all(
    symbols.map(async (symbol) => {
      try {
        const data = await polygonFetch(`/v3/reference/dividends/${symbol.toUpperCase()}`);
        return data.results || [];
      } catch {
        return [];
      }
    })
  );
  return results.flat();
}

let ws: WebSocket | null = null;
let reconnectTimer: NodeJS.Timeout | null = null;

export function connectWebSocket(symbols: string[], onTick: (symbol: string, price: number) => void) {
  if (ws) {
    ws.close();
  }

  (async () => {
    try {
      const apiKey = await getApiKey();
      ws = new WebSocket(`${WS_URL}?apiKey=${apiKey}`);

      ws.onopen = () => {
        console.log("Polygon WebSocket connected");
        // Subscribe to trades for all symbols
        const symbolsUpper = symbols.map(s => s.toUpperCase());
        ws?.send(JSON.stringify({
          action: "subscribe",
          params: symbolsUpper.map(s => `T.${s}`).join(",")
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.ev === "T" && data.sym) {
            const price = data.p;
            const symbol = data.sym;

            // Update market store with live price
            const store = useMarketStore.getState();
            const existing = store.tickers[symbol];
            if (existing) {
              store.upsertTicker({
                ...existing,
                price,
                fetchedAt: Date.now(),
              });
            }

            onTick(symbol, price);
          }
        } catch (e) {
          // Skip invalid messages
        }
      };

      ws.onerror = (error) => {
        console.error("Polygon WebSocket error:", error);
      };

      ws.onclose = () => {
        console.log("Polygon WebSocket closed");
        // Auto-reconnect after 5 seconds
        if (reconnectTimer) clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(() => {
          console.log("Reconnecting to Polygon WebSocket...");
          connectWebSocket(symbols, onTick);
        }, 5000);
      };
    } catch (error: any) {
      if (error.message.includes("CORS")) {
        console.error("WebSocket CORS error - will work with Tauri");
      } else {
        console.error("WebSocket connection error:", error);
      }
    }
  })();
}

export function disconnectWebSocket() {
  if (ws) {
    ws.close();
    ws = null;
  }
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function calculateEarningsDate(dateStr: string): Date {
  // Polygon returns dates in various formats, parse accordingly
  const date = new Date(dateStr);
  return isNaN(date.getTime()) ? new Date() : date;
}

function calculateEarningsDays(dateStr: string): number {
  const earningsDate = calculateEarningsDate(dateStr);
  const now = new Date();
  const diffTime = earningsDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}