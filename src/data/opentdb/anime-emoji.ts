export const DEFAULT_EMOJI = "🎌";

// Title keyword (lowercase, no accents) → emoji. Checked in order, so more specific titles come first.
// Each emoji is chosen so it doesn't hint at its question's answer.
const ANIME_EMOJI: [keyword: string, emoji: string][] = [
  ["full metal panic", "🪖"],
  ["fullmetal alchemist", "⚗️"],
  ["full metal alchemist", "⚗️"],
  ["jojo", "🕺"],
  ["railgun", "🪙"],
  ["fairy tail", "🧚"],
  ["future diary", "📱"],
  ["inuyasha", "🏹"],
  ["one piece", "🏴‍☠️"],
  ["haruhi", "🆘"],
  ["to love-ru", "💘"],
  ["hatsune miku", "🎤"],
  ["digimon", "🦖"],
  ["kobayashi", "🐉"],
  ["wolf children", "🐺"],
  ["pokemon", "⚡"],
  ["ash ketchum", "⚡"],
  ["my hero academia", "🦸"],
  ["black butler", "🎩"],
  ["noragami", "⛩️"],
  ["seven deadly sins", "⚔️"],
  ["clannad", "🍡"],
  ["re:zero", "🔁"],
  ["log horizon", "🧭"],
  ["danganronpa", "🐻"],
  ["no game no life", "♟️"],
  ["gurren lagann", "🌀"],
  ["made in abyss", "🕳️"],
  ["yo-kai watch", "⌚"],
  ["kill la kill", "✂️"],
  ["cowboy bebop", "🤠"],
  ["bleach", "🗡️"],
  ["evangelion", "🤖"],
  ["spirited away", "🛁"],
  ["attack on titan", "🧱"],
  ["precure", "🌈"],
  ["astro boy", "🚀"],
  ["naruto", "🍥"],
  ["sailor moon", "🌙"],
  ["howl's moving castle", "🏰"],
];

// Matches on the English text, which every OpenTDB question has even when an Arabic translation exists.
export function emojiForQuestion(englishQuestion: string): string {
  const text = englishQuestion.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  return ANIME_EMOJI.find(([keyword]) => text.includes(keyword))?.[1] ?? DEFAULT_EMOJI;
}
