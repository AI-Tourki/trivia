import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fetchOpenTdbQuestions,
  OpenTdbError,
  RATE_LIMIT_WAIT_MS,
  toTriviaQuestions,
  type OpenTdbResponse,
} from "@/lib/opentdb";

// Real shape of an OpenTDB result with encode=url3986.
const SAMPLE: OpenTdbResponse = {
  response_code: 0,
  results: [
    {
      question: "What%20is%20the%20name%20of%20the%20corgi%20in%20%22Cowboy%20Bebop%22%3F",
      correct_answer: "Ein",
      incorrect_answers: ["Edward", "Rocket", "Joel%20%26%20Ellie"],
    },
  ],
};

const RATE_LIMITED: OpenTdbResponse = { response_code: 5, results: [] };

function mockFetchResponses(...bodies: OpenTdbResponse[]) {
  const fetchMock = vi.fn();
  for (const body of bodies) fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => body });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const TOKEN_KEY = "opentdb-session-token";

// A minimal stand-in for the browser's localStorage (Node has none).
function stubLocalStorage(saved: Record<string, string> = {}) {
  const store = new Map(Object.entries(saved));
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  });
  return store;
}

const json = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

beforeEach(() => {
  // Most tests start with a saved token, so no token request happens.
  stubLocalStorage({ [TOKEN_KEY]: "saved-token" });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("toTriviaQuestions", () => {
  it("should decode URL-encoded text when converting a question", () => {
    const [question] = toTriviaQuestions(SAMPLE);
    expect(question.prompt.en).toBe('What is the name of the corgi in "Cowboy Bebop"?');
    expect(question.answers.map((answer) => answer.en)).toContain("Joel & Ellie");
  });

  it("should point correctIndex at the correct answer whatever the shuffle order", () => {
    for (const randomValue of [0, 0.3, 0.6, 0.99]) {
      const [question] = toTriviaQuestions(SAMPLE, () => randomValue);
      expect(question.answers[question.correctIndex].en).toBe("Ein");
    }
  });

  it("should never put the right answer in the same place on two questions in a row", () => {
    const fiveQuestions: OpenTdbResponse = { response_code: 0, results: Array(5).fill(SAMPLE.results[0]) };
    // A fixed "random" makes the shuffle land the right answer in the same slot every time.
    const slots = toTriviaQuestions(fiveQuestions, () => 0).map((question) => question.correctIndex);
    for (let i = 1; i < slots.length; i++) expect(slots[i]).not.toBe(slots[i - 1]);
  });

  it("should keep all 4 answers when shuffling", () => {
    const [question] = toTriviaQuestions(SAMPLE, () => 0.42);
    expect(question.answers.map((answer) => answer.en).sort()).toEqual(["Edward", "Ein", "Joel & Ellie", "Rocket"]);
  });

  it("should use the Arabic translation when the question is in the translated pool", () => {
    const [question] = toTriviaQuestions({
      response_code: 0,
      results: [
        {
          question: "What%20year%20did%20%22Attack%20on%20Titan%22%20first%20air%3F",
          correct_answer: "2013",
          incorrect_answers: ["2014", "2012", "2015"],
        },
      ],
    });
    expect(question.prompt.en).toBe('What year did "Attack on Titan" first air?');
    expect(question.prompt.ar).not.toBe(question.prompt.en);
    expect(question.prompt.ar.trim()).not.toBe("");
  });

  it("should show the same English text in both languages when the API has no translation", () => {
    const [question] = toTriviaQuestions(SAMPLE);
    expect(question.prompt.ar).toBe(question.prompt.en);
  });

  it("should return no questions when OpenTDB has none to give", () => {
    expect(toTriviaQuestions({ response_code: 1, results: [] })).toEqual([]);
    expect(toTriviaQuestions({ response_code: 0, results: [] })).toEqual([]);
  });

  it("should throw when OpenTDB reports an error code", () => {
    expect(() => toTriviaQuestions(RATE_LIMITED)).toThrow(OpenTdbError);
  });
});

describe("fetchOpenTdbQuestions", () => {
  it("should return questions when the first request succeeds", async () => {
    const fetchMock = mockFetchResponses(SAMPLE);
    await expect(fetchOpenTdbQuestions()).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should wait and retry once when rate limited", async () => {
    vi.useFakeTimers();
    const fetchMock = mockFetchResponses(RATE_LIMITED, SAMPLE);

    const result = fetchOpenTdbQuestions();
    await vi.advanceTimersByTimeAsync(RATE_LIMIT_WAIT_MS);

    await expect(result).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("should succeed when rate limited twice and then let through", async () => {
    vi.useFakeTimers();
    mockFetchResponses(RATE_LIMITED, RATE_LIMITED, SAMPLE);

    const result = fetchOpenTdbQuestions();
    await vi.advanceTimersByTimeAsync(RATE_LIMIT_WAIT_MS * 2);

    await expect(result).resolves.toHaveLength(1);
  });

  it("should give up when still rate limited after two retries", async () => {
    vi.useFakeTimers();
    const fetchMock = mockFetchResponses(RATE_LIMITED, RATE_LIMITED, RATE_LIMITED);

    const result = fetchOpenTdbQuestions();
    const assertion = expect(result).rejects.toThrow(OpenTdbError);
    await vi.advanceTimersByTimeAsync(RATE_LIMIT_WAIT_MS * 2);

    await assertion;
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("should wait and retry once when OpenTDB answers HTTP 429", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 429, json: async () => RATE_LIMITED })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => SAMPLE });
    vi.stubGlobal("fetch", fetchMock);

    const result = fetchOpenTdbQuestions();
    await vi.advanceTimersByTimeAsync(RATE_LIMIT_WAIT_MS);

    await expect(result).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("should throw when the HTTP request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503, json: async () => ({}) }));
    await expect(fetchOpenTdbQuestions()).rejects.toThrow("HTTP 503");
  });
});

describe("fetchOpenTdbQuestions session token", () => {
  it("should send the saved token when one is stored", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(SAMPLE));
    vi.stubGlobal("fetch", fetchMock);

    await fetchOpenTdbQuestions();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain("&token=saved-token");
  });

  it("should get a token, save it, and wait before asking for questions when none is saved", async () => {
    vi.useFakeTimers();
    const store = stubLocalStorage();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ response_code: 0, token: "new-token" }))
      .mockResolvedValueOnce(json(SAMPLE));
    vi.stubGlobal("fetch", fetchMock);

    const result = fetchOpenTdbQuestions();
    await vi.advanceTimersByTimeAsync(RATE_LIMIT_WAIT_MS - 1);
    expect(fetchMock).toHaveBeenCalledTimes(1); // still waiting out the rate limit
    await vi.advanceTimersByTimeAsync(1);

    await expect(result).resolves.toHaveLength(1);
    expect(fetchMock.mock.calls[0][0]).toContain("api_token.php?command=request");
    expect(fetchMock.mock.calls[1][0]).toContain("&token=new-token");
    expect(store.get(TOKEN_KEY)).toBe("new-token");
  });

  it.each([
    [1, "no questions left for this amount"],
    [3, "token expired"],
    [4, "every question already seen"],
  ])("should get a fresh token and retry when OpenTDB answers code %i (%s)", async (code) => {
    vi.useFakeTimers();
    const store = stubLocalStorage({ [TOKEN_KEY]: "old-token" });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ response_code: code, results: [] }))
      .mockResolvedValueOnce(json({ response_code: 0, token: "fresh-token" }))
      .mockResolvedValueOnce(json(SAMPLE));
    vi.stubGlobal("fetch", fetchMock);

    const result = fetchOpenTdbQuestions();
    await vi.advanceTimersByTimeAsync(RATE_LIMIT_WAIT_MS);

    await expect(result).resolves.toHaveLength(1);
    expect(fetchMock.mock.calls[2][0]).toContain("&token=fresh-token");
    expect(store.get(TOKEN_KEY)).toBe("fresh-token");
  });

  it("should still play, without a token, when the token request fails", async () => {
    stubLocalStorage();
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(json(SAMPLE));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchOpenTdbQuestions()).resolves.toHaveLength(1);
    expect(fetchMock.mock.calls[1][0]).not.toContain("token=");
  });

  it("should show the empty screen when there are still no questions after a fresh token", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ response_code: 1, results: [] }))
      .mockResolvedValueOnce(json({ response_code: 0, token: "fresh-token" }))
      .mockResolvedValueOnce(json({ response_code: 1, results: [] }));
    vi.stubGlobal("fetch", fetchMock);

    const result = fetchOpenTdbQuestions();
    await vi.advanceTimersByTimeAsync(RATE_LIMIT_WAIT_MS);

    await expect(result).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
