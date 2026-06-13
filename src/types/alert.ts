export type AlertType = "price" | "volume" | "earnings" | "bot";
export type AlertCondition = "above" | "below" | "spike" | "proximity";

export interface Alert {
  id: string;
  symbol: string;
  type: AlertType;
  condition: AlertCondition;
  value: number;
  enabled: boolean;
  createdAt: number;
  triggered?: boolean;
}

export interface AlertEvent {
  id: string;
  alertId: string;
  symbol: string;
  type: AlertType;
  message: string;
  triggeredAt: number;
}