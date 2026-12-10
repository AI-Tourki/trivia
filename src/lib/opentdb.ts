import type { TriviaQuestion } from "@/data/questions";
import arabicTranslations from "@/data/opentdb/anime-easy.ar.json";

const ARABIC_TRANSLATIONS: Record<string, string> = arabicTranslations;

// Category 31 = Entertainment: Japanese Anime & Manga.
// encode=url3986 lets us decode with decodeURIComponent instead of parsing HTML entities.
export const OPENTDB_URL =
  "https://opentdb.com/api.php?amount=5&category=31&difficulty=easy&type=multiple&encode=url3986";

// OpenTDB allows one request per IP every 5 seconds.
export const RATE_LIMIT_WAIT_MS = 5000;
const RATE_LIMITED = 5;
const NO_RESULTS = 1;

type OpenTdbQuestion = {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

export type OpenTdbResponse = {
  response_code: number;
  results: OpenTdbQuestion[];
};

export class OpenTdbError extends Error {
  constructor(readonly responseCode: number) {
    super(`OpenTDB returned response_code ${responseCode}`);
  }
}

// Fisher–Yates; `random` is injectable so tests are predictable.
function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// OpenTDB is English only. Arabic comes from a pre-translated snapshot of the pool
// (src/data/opentdb/); a question added to OpenTDB later falls back to English.
function bothLanguages(encoded: string) {
  const text = decodeURIComponent(encoded);
  return { ar: ARABIC_TRANSLATIONS[text.trim()] || text, en: text };
}

export function toTriviaQuestions(data: OpenTdbResponse, random: () => number = Math.random): TriviaQuestion[] {
  if (data.response_code === NO_RESULTS) return [];
  if (data.response_code !== 0) throw new OpenTdbError(data.response_code);

  let previousSlot = -1;
  return data.results
    .filter((item) => item.incorrect_answers.length === 3)
    .map((item, index) => {
      const answers = shuffle([item.correct_answer, ...item.incorrect_answers], random).map(bothLanguages);
      const correctText = decodeURIComponent(item.correct_answer);
      let correctIndex = answers.findIndex((answer) => answer.en === correctText);

      // A plain shuffle can land the right answer in the same slot twice in a row; move it one over.
      if (correctIndex === previousSlot) {
        const nextSlot = (correctIndex + 1) % answers.length;
        [answers[correctIndex], answers[nextSlot]] = [answers[nextSlot], answers[correctIndex]];
        correctIndex = nextSlot;
      }
      previousSlot = correctIndex;

      return {
        id: `opentdb-${index}`,
        emoji: "🎌",
        prompt: bothLanguages(item.question),
        answers: answers as TriviaQuestion["answers"],
        correctIndex: correctIndex as TriviaQuestion["correctIndex"],
      };
    });
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchOpenTdbQuestions(): Promise<TriviaQuestion[]> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(OPENTDB_URL, { cache: "no-store" });
    // The rate limit arrives either as HTTP 429 or as response_code 5 in a 200 response.
    const data: OpenTdbResponse | null = response.ok ? await response.json() : null;
    const isRateLimited = response.status === 429 || data?.response_code === RATE_LIMITED;

    if (isRateLimited && attempt === 1) {
      await wait(RATE_LIMIT_WAIT_MS);
      continue;
    }
    if (!data) throw new Error(`OpenTDB request failed with HTTP ${response.status}`);
    return toTriviaQuestions(data);
  }
}
