export type IntelTag = "MACRO" | "FLOW" | "EARNINGS" | "SECTOR";
export type IntelSeverity = "high" | "medium" | "low";

export interface IntelCard {
  id: string;
  ticker: string;
  tag: IntelTag;
  headline: string;
  body: string;
  severity: IntelSeverity;
  createdAt: number;
  pinned?: boolean;
  pinnedLabel?: string;
}