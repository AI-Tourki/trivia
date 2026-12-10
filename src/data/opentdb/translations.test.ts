import { describe, expect, it } from "vitest";
import englishPool from "@/data/opentdb/anime-easy.en.json";
import arabic from "@/data/opentdb/anime-easy.ar.json";

const translations: Record<string, string> = arabic;

// Guards the Arabic snapshot of OpenTDB's easy anime pool.
describe("OpenTDB Arabic translations", () => {
  it("should have a translation key for every question and answer in the pool", () => {
    const missing = englishPool
      .flatMap((q) => [q.question, q.correct_answer, ...q.incorrect_answers])
      .filter((text) => !(text in translations));
    expect(missing).toEqual([]);
  });

  it("should have a non-empty Arabic value for every key", () => {
    const empty = Object.entries(translations)
      .filter(([, value]) => value.trim() === "")
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });

  it.each(englishPool)("should keep the 4 Arabic answers different when showing: $question", (q) => {
    const answers = [q.correct_answer, ...q.incorrect_answers].map((text) => translations[text]);
    expect(new Set(answers).size).toBe(4);
  });
});
