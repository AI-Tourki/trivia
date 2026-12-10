// Server-only: the one place that sends requests to OpenRouter with our key.
import { CHAT_FALLBACK_MODELS, CHAT_MODEL } from "@/lib/chat";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

type Message = { role: "system" | "user" | "assistant"; content: string };
// Errors where another model can't help: no key, or the daily limit that every free model shares.
export const isFinalError = (error: string) => error === "not_configured" || error === "daily_limit";

export type OpenRouterResult = { ok: true; text: string; model: string } | { ok: false; status: number; error: string };

type Options = {
  maxTokens: number;
  // The main model; defaults to the chat model. Must be free: the browser never chooses it.
  model?: string;
  timeoutMs: number;
  // Free backups tried in order when the main model is busy. Must be free: the browser never chooses these.
  fallbackModels?: string[];
  // JSON mode: the provider guarantees valid JSON. Only some models support it, so pass matching fallbacks.
  json?: boolean;
};

export async function askOpenRouter(
  messages: Message[],
  { maxTokens, timeoutMs, model = CHAT_MODEL, fallbackModels = CHAT_FALLBACK_MODELS, json = false }: Options,
): Promise<OpenRouterResult> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return { ok: false, status: 503, error: "not_configured" };

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        // Models are fixed here, never taken from the browser, so nobody can switch to a paid one.
        model,
        models: fallbackModels,
        ...(json && { response_format: { type: "json_object" } }),
        messages,
        // Every free model "thinks" before replying, and that thinking used up the whole token cap,
        // leaving an empty reply. Short trivia tasks don't need it, so it's turned off.
        reasoning: { enabled: false },
        max_completion_tokens: maxTokens,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    // 429 means two different things: a model busy for a moment (retry works), or our key's free
    // daily limit used up (retry fails until the daily reset). OpenRouter marks the second one.
    if (response.status === 429) {
      const body = await response.text().catch(() => "");
      const dailyLimit = body.includes("openrouter_free_tier_daily") || body.includes("free-models-per-day");
      return { ok: false, status: 429, error: dailyLimit ? "daily_limit" : "busy" };
    }

    const data: { model?: string; choices?: { message?: { content?: string } }[] } | null = await response.json().catch(() => null);
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!response.ok || !text) {
      console.error("OpenRouter request failed:", response.status, JSON.stringify(data).slice(0, 300));
      return { ok: false, status: 502, error: "upstream" };
    }
    return { ok: true, text, model: data?.model ?? "unknown" };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    console.error("OpenRouter request error:", error);
    return { ok: false, status: timedOut ? 504 : 502, error: timedOut ? "timeout" : "upstream" };
  }
}
