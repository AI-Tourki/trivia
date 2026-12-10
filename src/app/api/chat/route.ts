import { buildSystemPrompt, parseChatRequest } from "@/lib/chat";
import { askOpenRouter } from "@/lib/openrouter";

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

  const result = await askOpenRouter(
    [{ role: "system", content: buildSystemPrompt(parsed.question) }, ...parsed.messages],
    { maxTokens: 400, timeoutMs: 30_000 },
  );
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ reply: result.text });
}
