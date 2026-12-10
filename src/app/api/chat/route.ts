import { CHAT_FALLBACK_MODELS, CHAT_MODEL, buildSystemPrompt, parseChatRequest } from "@/lib/chat";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// Runs on the server only: the browser calls this route, and the key never leaves Vercel.
// shortcut: waits for the whole reply instead of streaming it word by word; stream it if replies feel slow.
export async function POST(request: Request) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return Response.json({ error: "not_configured" }, { status: 503 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = parseChatRequest(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        // Models are fixed here, never taken from the browser, so nobody can switch to a paid one.
        model: CHAT_MODEL,
        models: CHAT_FALLBACK_MODELS,
        messages: [{ role: "system", content: buildSystemPrompt(parsed.question) }, ...parsed.messages],
        // Every free model "thinks" before replying, and that thinking used up the whole word cap,
        // leaving an empty reply. A short trivia chat doesn't need it, so it's turned off.
        reasoning: { enabled: false },
        max_completion_tokens: 400,
      }),
      signal: AbortSignal.timeout(30_000),
    });

    // Free models are shared and often busy; tell the player to retry rather than showing a generic error.
    if (response.status === 429) return Response.json({ error: "busy" }, { status: 429 });

    const data: { choices?: { message?: { content?: string } }[] } | null = await response.json().catch(() => null);
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!response.ok || !reply) {
      console.error("OpenRouter chat failed:", response.status, JSON.stringify(data).slice(0, 300));
      return Response.json({ error: "upstream" }, { status: 502 });
    }
    return Response.json({ reply });
  } catch (error) {
    console.error("OpenRouter chat request error:", error);
    return Response.json({ error: "upstream" }, { status: 502 });
  }
}
