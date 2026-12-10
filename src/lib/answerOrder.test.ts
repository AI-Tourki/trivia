import { describe, expect, it } from "vitest";
import { orderAnswers } from "@/lib/answerOrder";

const FIVE = Array.from({ length: 5 }, (_, i) => ({ correct: `right ${i}`, wrong: [`a${i}`, `b${i}`, `c${i}`] }));

describe("orderAnswers", () => {
  it("should never put the right answer in the same slot on two questions in a row", () => {
    // A fixed "random" makes a plain shuffle land the right answer in the same slot every time.
    const slots = orderAnswers(FIVE, () => 0).map((question) => question.correctIndex);
    for (let i = 1; i < slots.length; i++) expect(slots[i]).not.toBe(slots[i - 1]);
  });

  it("should keep all 4 answers and point correctIndex at the right one", () => {
    for (const [i, question] of orderAnswers(FIVE).entries()) {
      expect([...question.answers].sort()).toEqual([`right ${i}`, `a${i}`, `b${i}`, `c${i}`].sort());
      expect(question.answers[question.correctIndex]).toBe(`right ${i}`);
    }
  });
});
