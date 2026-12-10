import { FREE_ROUTER_MODEL, buildSystemPrompt, parseChatRequest } from "@/lib/chat";
import { askOpenRouter, isFinalError } from "@/lib/openrouter";

// Runs on the server only: the browser calls this route, and the key never leaves Vercel.
// shortcut: waits for the whole reply instead of streaming it word by word; stream it if replies feel slow.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = parseChatRequest(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  const messages = [{ role: "system" as const, content: buildSystemPrompt(parsed.question) }, ...parsed.messages];
  let result = await askOpenRouter(messages, { maxTokens: 400, timeoutMs: 30_000 });
  // Our models busy or failing: let OpenRouter pick any other free model.
  if (!result.ok && !isFinalError(result.error)) {
    result = await askOpenRouter(messages, { maxTokens: 400, timeoutMs: 30_000, model: FREE_ROUTER_MODEL, fallbackModels: [] });
  }
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ reply: result.text });
}
