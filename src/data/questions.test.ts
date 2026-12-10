import { describe, expect, it } from "vitest";
import { FALLBACK_QUESTIONS } from "@/data/questions";

// Guards the question bank so a typo when adding questions fails here,
// not in front of a player.
describe("FALLBACK_QUESTIONS", () => {
  it("should have exactly 10 questions", () => {
    expect(FALLBACK_QUESTIONS).toHaveLength(10);
  });

  it("should give every question a unique id", () => {
    const ids = FALLBACK_QUESTIONS.map((question) => question.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(FALLBACK_QUESTIONS)("should have Arabic and English text when showing $id", (question) => {
    const texts = [question.prompt, ...question.answers];
    for (const text of texts) {
      expect(text.ar.trim()).not.toBe("");
      expect(text.en.trim()).not.toBe("");
    }
  });

  it.each(FALLBACK_QUESTIONS)("should have 4 different answers when showing $id", (question) => {
    expect(new Set(question.answers.map((answer) => answer.en)).size).toBe(4);
    expect(new Set(question.answers.map((answer) => answer.ar)).size).toBe(4);
  });

  it("should not always put the correct answer in the same slot", () => {
    const slots = new Set(FALLBACK_QUESTIONS.map((question) => question.correctIndex));
    expect(slots.size).toBeGreaterThan(1);
  });
});
