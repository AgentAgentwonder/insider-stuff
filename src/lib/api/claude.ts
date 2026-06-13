import type { BotMessage } from "@/types/bot";
import { AXIOM_SYSTEM_PROMPT } from "@/lib/constants/bot";
import { useBotStore } from "@/stores/botStore";
import { getConfig } from "@/lib/api/tauri";
import { invoke } from "@tauri-apps/api/core";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-3-sonnet";

// Check if running in Tauri environment
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

function interpolateSystemPrompt(context: any): string {
  let prompt = AXIOM_SYSTEM_PROMPT;
  if (context.ticker) {
    prompt = prompt.replace("CURRENT CONTEXT:", `CURRENT CONTEXT:\nTicker: ${context.ticker}`);
  }
  if (context.asset) {
    prompt = prompt.replace("CURRENT CONTEXT:", `CURRENT CONTEXT:\nTicker: ${context.ticker || "N/A"}\nAsset Class: ${context.asset}`);
  }
  if (context.price) {
    prompt = prompt.replace("CURRENT CONTEXT:", `CURRENT CONTEXT:\nTicker: ${context.ticker || "N/A"}\nAsset Class: ${context.asset || "N/A"}\nCurrent Price: $${context.price}`);
  }
  if (context.changePct) {
    prompt = prompt.replace("CURRENT CONTEXT:", `CURRENT CONTEXT:\nTicker: ${context.ticker || "N/A"}\nAsset Class: ${context.asset || "N/A"}\nCurrent Price: $${context.price || "N/A"}\n24h Change: ${context.changePct.toFixed(2)}%`);
  }
  return prompt;
}

async function anthropicFetch(endpoint: string, options: RequestInit): Promise<Response> {
  console.log("anthropicFetch called, isTauri:", isTauri);
  
  const apiKey = await getConfig("anthropic_key");
  if (!apiKey) {
    throw new Error("API key not found. Please add your Anthropic API key in Settings.");
  }

  console.log("API key found, length:", apiKey.length);

  const headers: Record<string, string> = {
    "x-api-key": apiKey,
    "anthropic-version": "2023-06-01",
    "content-type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };

  const body = options.body ? String(options.body) : undefined;

  try {
    if (isTauri) {
      console.log("Using Rust HTTP POST");
      const responseText = await invoke<string>("http_post", {
        url: `${ANTHROPIC_API_URL}${endpoint}`,
        headers: Object.entries(headers),
        body: body || "",
      });

      console.log("Anthropic API response length:", responseText.length);
      console.log("Anthropic API response:", responseText);

      return new Response(responseText, {
        status: 200,
        headers: new Headers(headers),
      });
    } else {
      console.log("Using browser fetch (will have CORS)");
      const response = await fetch(`${ANTHROPIC_API_URL}${endpoint}`, {
        method: "POST",
        headers,
        body: body || "",
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Anthropic API error: ${response.status} - ${error}`);
      }

      return response;
    }
  } catch (error: any) {
    console.error("Anthropic fetch error:", error);
    throw error;
  }
}

export async function askClaude(messages: BotMessage[], stream = false): Promise<string> {
  const context = useBotStore.getState().context;
  const systemPrompt = interpolateSystemPrompt(context);

  const filteredMessages = messages.filter(m => m.role !== "system");

  if (stream) {
    return streamClaude(systemPrompt, filteredMessages);
  } else {
    return nonStreamClaude(systemPrompt, filteredMessages);
  }
}

async function nonStreamClaude(systemPrompt: string, messages: BotMessage[]): Promise<string> {
  try {
    const response = await anthropicFetch("", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1000,
        system: systemPrompt,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
      }),
    });

    const data = await response.json();
    console.log("Parsed response data:", JSON.stringify(data));
    
    if (!data.content || !data.content[0]) {
      console.error("Invalid response structure:", data);
      throw new Error("Invalid response from Claude API");
    }
    
    return data.content[0].text;
  } catch (error: any) {
    console.error("nonStreamClaude error:", error);
    throw error;
  }
}

async function streamClaude(systemPrompt: string, messages: BotMessage[]): Promise<string> {
  const { addMessage, setMessages } = useBotStore.getState();
  
  // Add placeholder for streaming response
  const placeholder = addMessage({
    role: "assistant",
    content: "",
    ticker: messages[messages.length - 1]?.ticker,
  });
  
  let fullText = "";

  try {
    const response = await anthropicFetch("", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1000,
        system: systemPrompt,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        stream: true,
      }),
    });

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("No response body");
    }

    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            if (parsed.type === "content_block_delta" && parsed.delta?.text) {
              fullText += parsed.delta.text;
              setMessages(useBotStore.getState().messages.map(m =>
                m.id === placeholder.id ? { ...m, content: fullText } : m
              ));
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }

    return fullText;
  } catch (error: any) {
    throw error;
  }
}