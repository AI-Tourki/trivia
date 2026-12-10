import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/quiz/route";

const BUSY = { error: { message: "temporarily rate-limited upstream", code: 429 } };
const item = (i: number) => ({ question: { en: `Q${i}?`, ar: `س${i}؟` }, correct: { en: `R${i}`, ar: `ص${i}` }, wrong: [1, 2, 3].map((w) => ({ en: `W${i}-${w}`, ar: `خ${i}-${w}` })) });
const QUIZ = { model: "some/free-model", choices: [{ message: { content: JSON.stringify({ questions: [1, 2, 3, 4, 5].map(item) }) } }] };

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const quiz = () => POST(new Request("http://test/api/quiz", { method: "POST", body: JSON.stringify({ topic: "volcanoes" }) }));

describe("POST /api/quiz", () => {
  beforeEach(() => vi.stubEnv("OPENROUTER_API_KEY", "test-key"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("should let OpenRouter pick a free JSON-mode model when the Gemmas are busy", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(json(429, BUSY)).mockResolvedValueOnce(json(200, QUIZ));
    vi.stubGlobal("fetch", fetchMock);
    const response = await quiz();
    expect((await response.json()).questions).toHaveLength(5);
    const second = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(second.model).toBe("openrouter/free");
    expect(second.response_format).toEqual({ type: "json_object" });
  });
});
