import { afterEach, describe, expect, it, vi } from "vitest";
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

  it("should give up when still rate limited after the retry", async () => {
    vi.useFakeTimers();
    const fetchMock = mockFetchResponses(RATE_LIMITED, RATE_LIMITED);

    const result = fetchOpenTdbQuestions();
    const assertion = expect(result).rejects.toThrow(OpenTdbError);
    await vi.advanceTimersByTimeAsync(RATE_LIMIT_WAIT_MS);

    await assertion;
    expect(fetchMock).toHaveBeenCalledTimes(2);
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
