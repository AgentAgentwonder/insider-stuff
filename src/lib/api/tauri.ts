import { invoke } from "@tauri-apps/api/core";
import type { Trade } from "@/types/trade";
import type { Alert } from "@/types/alert";
import type { BotMessage } from "@/types/bot";

// Check if running in Tauri environment
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

// Custom console logger that displays on screen
const logMessages: string[] = [];
const MAX_LOGS = 50;

function logToScreen(message: string) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}`;
  logMessages.push(logEntry);
  if (logMessages.length > MAX_LOGS) {
    logMessages.shift();
  }
  
  // Update the on-screen console if it exists
  const consoleElement = document.getElementById('app-console');
  if (consoleElement) {
    consoleElement.textContent = logMessages.join('\n');
    consoleElement.scrollTop = consoleElement.scrollHeight;
  }
}

// Override console.log to also log to screen
const originalLog = console.log;
console.log = (...args: any[]) => {
  originalLog.apply(console, args);
  logToScreen(args.join(' '));
};

logToScreen("Tauri environment detection: " + isTauri);
logToScreen("Window __TAURI_INTERNALS__: " + (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window));
logToScreen("Window __TAURI__: " + (typeof window !== 'undefined' && '__TAURI__' in window));

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(`insideredge.${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeLS<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`insideredge.${key}`, JSON.stringify(value));
}
function upsertLS<T extends { id: string }>(key: string, item: T): void {
  const list = readLS<T[]>(key, []);
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.push(item);
  writeLS(key, list);
}

export const getTrades = async (): Promise<Trade[]> => {
  if (!isTauri) return readLS("trades", []);
  try {
    return await invoke("get_trades");
  } catch (e) {
    console.error("Failed to get trades:", e);
    return readLS("trades", []);
  }
};

export const saveTrade = async (t: Trade): Promise<void> => {
  if (!isTauri) return upsertLS("trades", t);
  try {
    await invoke("save_trade", { trade: t });
  } catch (e) {
    console.error("Failed to save trade:", e);
    upsertLS("trades", t);
  }
};

export const deleteTrade = async (id: string): Promise<void> => {
  if (!isTauri) {
    writeLS("trades", readLS<Trade[]>("trades", []).filter((t) => t.id !== id));
    return;
  }
  try {
    await invoke("delete_trade", { id });
  } catch (e) {
    console.error("Failed to delete trade:", e);
    writeLS("trades", readLS<Trade[]>("trades", []).filter((t) => t.id !== id));
  }
};

export const getAlerts = async (): Promise<Alert[]> => {
  if (!isTauri) return readLS("alerts", []);
  try {
    return await invoke("get_alerts");
  } catch (e) {
    console.error("Failed to get alerts:", e);
    return readLS("alerts", []);
  }
};

export const saveAlert = async (a: Alert): Promise<void> => {
  if (!isTauri) return upsertLS("alerts", a);
  try {
    await invoke("save_alert", { alert: a });
  } catch (e) {
    console.error("Failed to save alert:", e);
    upsertLS("alerts", a);
  }
};

export const deleteAlert = async (id: string): Promise<void> => {
  if (!isTauri) {
    writeLS("alerts", readLS<Alert[]>("alerts", []).filter((a) => a.id !== id));
    return;
  }
  try {
    await invoke("delete_alert", { id });
  } catch (e) {
    console.error("Failed to delete alert:", e);
    writeLS("alerts", readLS<Alert[]>("alerts", []).filter((a) => a.id !== id));
  }
};

export const toggleAlert = async (id: string): Promise<void> => {
  if (!isTauri) return;
  try {
    await invoke("toggle_alert", { id });
  } catch (e) {
    console.error("Failed to toggle alert:", e);
  }
};

export const getAlertHistory = async (): Promise<any[]> => {
  if (!isTauri) return [];
  try {
    return await invoke("get_alert_history");
  } catch (e) {
    console.error("Failed to get alert history:", e);
    return [];
  }
};

export const getChatHistory = async (): Promise<BotMessage[]> => {
  if (!isTauri) return readLS("chat", []);
  try {
    return await invoke("get_chat_history");
  } catch (e) {
    console.error("Failed to get chat history:", e);
    return readLS("chat", []);
  }
};

export const saveChatMessage = async (m: BotMessage): Promise<void> => {
  if (!isTauri) {
    const list = readLS<BotMessage[]>("chat", []);
    list.push(m);
    writeLS("chat", list);
    return;
  }
  try {
    await invoke("save_chat_message", { message: m });
  } catch (e) {
    console.error("Failed to save chat message:", e);
    const list = readLS<BotMessage[]>("chat", []);
    list.push(m);
    writeLS("chat", list);
  }
};

export const clearChatHistory = async (): Promise<void> => {
  if (!isTauri) return writeLS("chat", []);
  try {
    await invoke("save_chat_message", { message: [] });
  } catch (e) {
    console.error("Failed to clear chat history:", e);
    writeLS("chat", []);
  }
};

export const getWatchlist = async (): Promise<string[]> => {
  if (!isTauri) return readLS("watchlist", []);
  try {
    return await invoke("get_watchlist");
  } catch (e) {
    console.error("Failed to get watchlist:", e);
    return readLS("watchlist", []);
  }
};

export const saveWatchlist = async (symbols: string[]): Promise<void> => {
  if (!isTauri) return writeLS("watchlist", symbols);
  try {
    await invoke("save_watchlist", { symbols });
  } catch (e) {
    console.error("Failed to save watchlist:", e);
    writeLS("watchlist", symbols);
  }
};

export const getConfig = async (key: string): Promise<string | null> => {
  if (!isTauri) return localStorage.getItem(key);
  try {
    const value = await invoke("get_config", { key });
    return value as string;
  } catch (e) {
    console.error("Failed to get config:", e);
    return localStorage.getItem(key);
  }
};

export const setConfig = async (key: string, value: string): Promise<void> => {
  if (!isTauri) return localStorage.setItem(key, value);
  try {
    await invoke("set_config", { key, value });
  } catch (e) {
    console.error("Failed to set config:", e);
    localStorage.setItem(key, value);
  }
};