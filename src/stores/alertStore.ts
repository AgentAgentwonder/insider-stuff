import { create } from "zustand";
import type { Alert, AlertEvent } from "@/types/alert";

interface AlertState {
  alerts: Alert[];
  history: AlertEvent[];
  setAlerts: (a: Alert[]) => void;
  addAlert: (a: Omit<Alert, "id" | "createdAt" | "enabled"> & { enabled?: boolean }) => Alert;
  removeAlert: (id: string) => void;
  toggleAlert: (id: string) => void;
  pushHistory: (e: Omit<AlertEvent, "id" | "triggeredAt">) => void;
}
export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  history: [],
  setAlerts: (alerts) => set({ alerts }),
  addAlert: (a) => {
    const alert: Alert = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      enabled: a.enabled ?? true,
      symbol: a.symbol.toUpperCase(),
      type: a.type,
      condition: a.condition,
      value: a.value,
    };
    set((s) => ({ alerts: [alert, ...s.alerts] }));
    return alert;
  },
  removeAlert: (id) => set((s) => ({ alerts: s.alerts.filter((a) => a.id !== id) })),
  toggleAlert: (id) =>
    set((s) => ({
      alerts: s.alerts.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
    })),
  pushHistory: (e) =>
    set((s) => ({
      history: [
        { ...e, id: crypto.randomUUID(), triggeredAt: Date.now() },
        ...s.history,
      ].slice(0, 20),
    })),
}));