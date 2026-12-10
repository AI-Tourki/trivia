import { describe, expect, it } from "vitest";
import { emojiForQuestion, DEFAULT_EMOJI } from "@/data/opentdb/anime-emoji";
import pool from "@/data/opentdb/anime-easy.en.json";

describe("emojiForQuestion", () => {
  it("should pick the anime's emoji when the question names it", () => {
    expect(emojiForQuestion("Who is the main character with yellow hair in the anime Naruto?")).toBe("🍥");
    expect(emojiForQuestion('In "One Piece," what color is Tony Tony Chopper\'s nose?')).toBe("🏴‍☠️");
  });

  it("should match titles whatever their case or accents", () => {
    expect(emojiForQuestion("What color is Ryūko Matoi's half of the Scissor Blade in the anime Kill la KIll?")).toBe("✂️");
    expect(emojiForQuestion("Which Pokémon and it's evolutions were banned?")).toBe(emojiForQuestion("What was Ash's second Pokemon?"));
  });

  it("should tell Full Metal Panic and Full Metal Alchemist apart", () => {
    expect(emojiForQuestion("Who is the main heroine of the anime, Full Metal Panic!")).not.toBe(
      emojiForQuestion('Who was given the title "Full Metal" in the anime series "Full Metal Alchemist"?'),
    );
  });

  it("should fall back to the default emoji when no anime is named", () => {
    expect(emojiForQuestion("Which of the following originated as a manga?")).toBe(DEFAULT_EMOJI);
  });

  it("should give an anime emoji to every pool question that names an anime", () => {
    const withDefault = pool.filter((item) => emojiForQuestion(item.question) === DEFAULT_EMOJI).map((item) => item.question);
    // These three only ask "which anime...?", so there is no title to match.
    expect(withDefault).toEqual([
      "Kirito and Asuna are main characters from which anime?",
      'Which anime heavily features music from the genre "Eurobeat"?',
      "Which of the following originated as a manga?",
    ]);
  });
});
