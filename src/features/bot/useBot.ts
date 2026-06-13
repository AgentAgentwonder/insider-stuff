import { useEffect } from "react";
import { useBotStore } from "@/stores/botStore";
import { getChatHistory, saveChatMessage } from "@/lib/api/tauri";
import { BOT_OFFLINE_MESSAGE } from "@/lib/constants/bot";
import { getConfig } from "@/lib/api/tauri";
import { askClaude } from "@/lib/api/claude";

export function useBot() {
  const { messages, setMessages, addMessage } = useBotStore();

  // hydrate from storage once
  useEffect(() => {
    let cancelled = false;
    getChatHistory().then((h) => {
      if (!cancelled && h.length) setMessages(h);
    });
    return () => {
      cancelled = true;
    };
  }, [setMessages]);

  // when the last message is from the user, call Claude API
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last) return;
    void saveChatMessage(last);
    if (last.role !== "user") return;

    (async () => {
      const apiKey = await getConfig("anthropic_key");
      if (!apiKey) {
        const reply = addMessage({
          role: "assistant",
          content: BOT_OFFLINE_MESSAGE,
          ticker: last.ticker,
        });
        void saveChatMessage(reply);
        return;
      }

      // Call Claude API with streaming
      askClaude(messages, true)
        .then(() => {
          // Streaming updates messages in real-time via botStore
          const assistantMsg = messages[messages.length]; // The assistant message added during streaming
          if (assistantMsg) void saveChatMessage(assistantMsg);
        })
        .catch((error) => {
          const reply = addMessage({
            role: "assistant",
            content: `Error: ${error.message}`,
            ticker: last.ticker,
          });
          void saveChatMessage(reply);
        });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  return { messages };
}