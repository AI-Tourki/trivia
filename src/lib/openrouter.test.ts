import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { askOpenRouter } from "@/lib/openrouter";

// Trimmed copy of a real OpenRouter reply once the free daily limit was used up.
const DAILY_LIMIT_BODY = {
  error: {
    message: "Rate limit exceeded: free-models-per-day. Add 10 credits to unlock 1000 free model requests per day",
    code: 429,
    metadata: { limit_source: "openrouter_free_tier_daily" },
  },
};
const BUSY_BODY = { error: { message: "google/gemma-4-31b-it:free is temporarily rate-limited upstream", code: 429 } };

function replyWith(status: number, body: unknown) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
}

const ask = () => askOpenRouter([{ role: "user", content: "hi" }], { maxTokens: 5, timeoutMs: 1000 });

describe("askOpenRouter", () => {
  beforeEach(() => vi.stubEnv("OPENROUTER_API_KEY", "test-key"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("should report daily_limit when the free daily limit is used up", async () => {
    replyWith(429, DAILY_LIMIT_BODY);
    expect(await ask()).toEqual({ ok: false, status: 429, error: "daily_limit" });
  });

  it("should report busy when a model is only rate-limited for a moment", async () => {
    replyWith(429, BUSY_BODY);
    expect(await ask()).toEqual({ ok: false, status: 429, error: "busy" });
  });

  it("should return the reply text when the call works", async () => {
    replyWith(200, { model: "m", choices: [{ message: { content: " hello " } }] });
    expect(await ask()).toEqual({ ok: true, text: "hello", model: "m" });
  });
});
