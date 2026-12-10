import type { TriviaQuestion } from "@/data/questions";
import arabicTranslations from "@/data/opentdb/anime-easy.ar.json";
import { emojiForQuestion } from "@/data/opentdb/anime-emoji";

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

      const prompt = bothLanguages(item.question);
      return {
        id: `opentdb-${index}`,
        emoji: emojiForQuestion(prompt.en),
        prompt,
        answers: answers as TriviaQuestion["answers"],
        correctIndex: correctIndex as TriviaQuestion["correctIndex"],
      };
    });
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A session token makes OpenTDB skip questions this browser has already seen.
// It is saved so refreshes and new games reuse it; OpenTDB expires it after 6 hours unused.
const TOKEN_URL = "https://opentdb.com/api_token.php?command=request";
const TOKEN_STORAGE_KEY = "opentdb-session-token";
const TOKEN_NOT_FOUND = 3;
const TOKEN_EMPTY = 4;

function readSavedToken(): string | null {
  try {
    return globalThis.localStorage?.getItem(TOKEN_STORAGE_KEY) ?? null;
  } catch {
    return null; // storage blocked (e.g. private mode): play without a token
  }
}

function saveToken(token: string | null) {
  try {
    if (token) globalThis.localStorage?.setItem(TOKEN_STORAGE_KEY, token);
    else globalThis.localStorage?.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // storage blocked: the token just won't survive a refresh
  }
}

// Returns null instead of throwing: a missing token only means repeats are possible, not that the game fails.
async function requestNewToken(): Promise<string | null> {
  try {
    const response = await fetch(TOKEN_URL, { cache: "no-store" });
    const data: { response_code: number; token?: string } | null = response.ok ? await response.json() : null;
    const token = data?.response_code === 0 && data.token ? data.token : null;
    saveToken(token);
    return token;
  } catch (error) {
    console.warn("Could not get an OpenTDB session token; questions may repeat.", error);
    saveToken(null);
    return null;
  }
}

export async function fetchOpenTdbQuestions(): Promise<TriviaQuestion[]> {
  let token = readSavedToken();
  if (!token) {
    token = await requestNewToken();
    // The token request counts toward the 1-request-per-5-seconds limit.
    if (token) await wait(RATE_LIMIT_WAIT_MS);
  }

  let rateLimitRetries = 0;
  let refreshedToken = false;
  for (;;) {
    const url = token ? `${OPENTDB_URL}&token=${token}` : OPENTDB_URL;
    const response = await fetch(url, { cache: "no-store" });
    // The rate limit arrives either as HTTP 429 or as response_code 5 in a 200 response.
    const data: OpenTdbResponse | null = response.ok ? await response.json() : null;
    const code = data?.response_code;

    // OpenTDB's 5-second window isn't exact (measured: a 5.5 s gap was still blocked once), so retry twice.
    if ((response.status === 429 || code === RATE_LIMITED) && rateLimitRetries < 2) {
      rateLimitRetries++;
      await wait(RATE_LIMIT_WAIT_MS);
      continue;
    }

    // Expired token, or this token has seen (almost) every question: a new token starts the pool over.
    const tokenUsedUp = code === TOKEN_NOT_FOUND || code === TOKEN_EMPTY || code === NO_RESULTS;
    if (token && tokenUsedUp && !refreshedToken) {
      refreshedToken = true;
      token = await requestNewToken();
      await wait(RATE_LIMIT_WAIT_MS);
      continue;
    }

    if (!data) throw new Error(`OpenTDB request failed with HTTP ${response.status}`);
    return toTriviaQuestions(data);
  }
}
