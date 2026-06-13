export type BotRole = "user" | "assistant" | "system";
export interface BotMessage {
  id: string;
  role: BotRole;
  content: string;
  ticker?: string;
  createdAt: number;
}
export interface BotContext {
  ticker?: string;
  asset?: "stock" | "crypto";
  price?: number;
  changePct?: number;
}