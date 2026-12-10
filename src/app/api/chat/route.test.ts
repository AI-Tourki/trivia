import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/chat/route";

const BUSY = { error: { message: "temporarily rate-limited upstream", code: 429 } };
const DAILY = { error: { message: "Rate limit exceeded: free-models-per-day", metadata: { limit_source: "openrouter_free_tier_daily" } } };
const OK = { model: "some/free-model", choices: [{ message: { content: "Here's a hint!" } }] };

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const chat = () =>
  POST(new Request("http://test/api/chat", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "hint?" }], question: null }) }));
const modelsSent = (fetchMock: ReturnType<typeof vi.fn>) => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body).model);

describe("POST /api/chat", () => {
  beforeEach(() => vi.stubEnv("OPENROUTER_API_KEY", "test-key"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("should let OpenRouter pick another free model when ours are busy", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(json(429, BUSY)).mockResolvedValueOnce(json(200, OK));
    vi.stubGlobal("fetch", fetchMock);
    const response = await chat();
    expect(await response.json()).toEqual({ reply: "Here's a hint!" });
    expect(modelsSent(fetchMock)).toEqual(["google/gemma-4-31b-it:free", "openrouter/free"]);
  });

  it("should not try again when the daily limit is used up", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(429, DAILY));
    vi.stubGlobal("fetch", fetchMock);
    const response = await chat();
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: "daily_limit" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
