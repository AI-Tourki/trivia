import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildQuizInstructions, parseAiQuiz, parseTopic, QUIZ_LENGTH } from "@/lib/aiQuiz";

const item = (i: number) => ({
  question: { en: `Question ${i}?`, ar: `سؤال ${i}؟` },
  correct: { en: `Right ${i}`, ar: `صح ${i}` },
  wrong: [1, 2, 3].map((w) => ({ en: `Wrong ${i}.${w}`, ar: `خطأ ${i}.${w}` })),
});
const CLEAN = JSON.stringify({ questions: [1, 2, 3, 4, 5].map(item) });

describe("parseAiQuiz", () => {
  it("should turn a clean reply into 5 game questions in both languages", () => {
    const result = parseAiQuiz(CLEAN);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.questions).toHaveLength(QUIZ_LENGTH);
    const first = result.questions[0];
    expect(first.prompt).toEqual({ en: "Question 1?", ar: "سؤال 1؟" });
    expect(first.answers[first.correctIndex]).toEqual({ en: "Right 1", ar: "صح 1" });
    expect(new Set(result.questions.map((q) => q.id)).size).toBe(QUIZ_LENGTH);
  });

  it("should never put the right answer in the same place twice in a row", () => {
    const result = parseAiQuiz(CLEAN, () => 0);
    const slots = result.ok ? result.questions.map((q) => q.correctIndex) : [];
    for (let i = 1; i < slots.length; i++) expect(slots[i]).not.toBe(slots[i - 1]);
  });

  it.each([
    ["wrapped in a ```json code fence", "```json\n" + CLEAN + "\n```"],
    ["with chatty text around it", "Sure! Here is your quiz:\n" + CLEAN + "\nHave fun!"],
    ["as a bare list instead of an object", JSON.stringify([1, 2, 3, 4, 5].map(item))],
    // Both mistakes below are copied from real free-model replies.
    ["with extra closing brackets at the end", CLEAN + "]}"],
    [
      "that closes the list after the first question and carries on",
      `{"questions":[${JSON.stringify(item(1))}]},` + [2, 3, 4, 5].map((i) => JSON.stringify(item(i))).join(",") + "]}",
    ],
    ["with a missing \"ar\": label", CLEAN.replace('"correct":{"en":"Right 1","ar":"صح 1"}', '"correct":{"en":"Right 1","صح 1"}')],
  ])("should still read a reply %s", (_name, reply) => {
    expect(parseAiQuiz(reply).ok).toBe(true);
  });

  it("should use the English text for Arabic when the AI sends plain strings", () => {
    const plain = { questions: [1, 2, 3, 4, 5].map((i) => ({ question: `Q${i}?`, correct: "yes", wrong: ["a", "b", "c"] })) };
    const result = parseAiQuiz(JSON.stringify(plain));
    expect(result.ok && result.questions[0].prompt).toEqual({ en: "Q1?", ar: "Q1?" });
  });

  it("should keep only the first 5 when the AI sends more", () => {
    const result = parseAiQuiz(JSON.stringify({ questions: [1, 2, 3, 4, 5, 6, 7].map(item) }));
    expect(result.ok && result.questions).toHaveLength(QUIZ_LENGTH);
  });

  it("should skip a broken question and still succeed if 5 good ones remain", () => {
    const broken = { question: "No answers here" };
    const result = parseAiQuiz(JSON.stringify({ questions: [broken, ...[1, 2, 3, 4, 5].map(item)] }));
    expect(result.ok && result.questions[0].prompt.en).toBe("Question 1?");
  });

  it.each([
    ["not JSON at all", "I can't make a quiz about that, sorry."],
    ["empty", ""],
    ["cut off halfway", CLEAN.slice(0, 200)],
    ["fewer than 5 good questions", JSON.stringify({ questions: [1, 2, 3].map(item) })],
    ["a question with only 2 wrong answers", JSON.stringify({ questions: [1, 2, 3, 4, 5].map((i) => ({ ...item(i), wrong: item(i).wrong.slice(0, 2) })) })],
    ["the right answer repeated as a wrong one", JSON.stringify({ questions: [1, 2, 3, 4, 5].map((i) => ({ ...item(i), wrong: [item(i).correct, ...item(i).wrong.slice(1)] })) })],
  ])("should fail without crashing when the reply is %s", (_name, reply) => {
    expect(parseAiQuiz(reply)).toEqual({ ok: false, reason: expect.any(String) });
  });
});

describe("parseTopic", () => {
  it("should accept a normal topic and trim it", () => {
    expect(parseTopic({ topic: "  Real Madrid  " })).toBe("Real Madrid");
  });

  it.each([[null], [{}], [{ topic: "   " }], [{ topic: 42 }], [{ topic: "x".repeat(101) }]])(
    "should reject %j",
    (body) => {
      expect(parseTopic(body)).toBeNull();
    },
  );
});

describe("buildQuizInstructions", () => {
  it("should ask for exactly 5 questions as JSON only, in both languages", () => {
    const text = buildQuizInstructions();
    expect(text).toMatch(/exactly 5/i);
    expect(text).toMatch(/JSON only/i);
    expect(text).toContain('"ar"');
  });
});

describe("parseAiQuiz on a real broken reply", () => {
  it("should rescue all 5 questions from a real free-model reply with stray brackets between questions", () => {
    // Saved from nvidia/nemotron-3.5-lightning:free: it closed the list after question 1, then kept going.
    const reply = readFileSync(new URL("./fixtures/broken-quiz-reply.txt", import.meta.url), "utf8");
    const result = parseAiQuiz(reply);
    expect(result.ok && result.questions).toHaveLength(QUIZ_LENGTH);
  });
});
