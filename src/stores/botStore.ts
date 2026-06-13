import { create } from "zustand";
import type { BotMessage, BotContext } from "@/types/bot";

interface BotState {
  messages: BotMessage[];
  context: BotContext;
  isOpen: boolean;
  setMessages: (m: BotMessage[]) => void;
  addMessage: (m: Omit<BotMessage, "id" | "createdAt"> & { id?: string }) => BotMessage;
  setContext: (c: BotContext) => void;
  toggle: (b?: boolean) => void;
  clear: () => void;
}

export const useBotStore = create<BotState>((set) => ({
  messages: [],
  context: {},
  isOpen: true,
  setMessages: (messages) => set({ messages }),
  addMessage: (m) => {
    const msg: BotMessage = {
      id: m.id ?? crypto.randomUUID(),
      role: m.role,
      content: m.content,
      ticker: m.ticker,
      createdAt: Date.now(),
    };
    set((s) => ({ messages: [...s.messages, msg] }));
    return msg;
  },
  setContext: (context) => set({ context }),
  toggle: (b) => set((s) => ({ isOpen: b ?? !s.isOpen })),
  clear: () => set({ messages: [] }),
}));