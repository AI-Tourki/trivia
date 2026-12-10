# Trivia

A single-player trivia game for the web, in Arabic and English.

**Play it live:** https://trivia-murex-nu.vercel.app

Deployed on Vercel. Every merge into `main` redeploys the site, and every pull request gets its own preview link.

Category: **Entertainment: Japanese Anime & Manga**, with questions loaded live from [Open Trivia DB](https://opentdb.com).

## Features

- Single player, 5 new easy questions per game, 4 answers each
- A fresh set of questions from Open Trivia DB on every game
- Instant right/wrong feedback after every answer, with the correct answer shown
- Score always visible, with a progress bar
- Final score screen with a **Play again** button
- Arabic (right-to-left, default) and English (left-to-right) interface, switchable at any time

> **Arabic questions:** Open Trivia DB is English only, so its whole easy Anime & Manga pool (51 questions, 251 strings) was translated once and saved in `src/data/opentdb/anime-easy.ar.json`. The game looks each question and answer up by its exact English text. A question OpenTDB adds later shows in English until it is added to that file.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript for the frontend
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Vercel](https://vercel.com) for deployment

### No database

This project does **not** use a database or a backend of its own.

- **Questions** come from the free [Open Trivia DB API](https://opentdb.com/api_config.php), fetched directly by the player's browser. No API key is needed.
- **Rate limit:** OpenTDB allows about one request per IP every 5 seconds. If it says "too many requests", the game waits 5 seconds and tries again, up to twice.
- **No repeats:** on the first visit the game asks OpenTDB for a session token and saves it in `localStorage`. With it, OpenTDB never sends a question this browser has already seen, until all 51 are used up. Then the game gets a new token and the pool starts over. If the token request fails, the game still plays without one. A token expires after 6 hours unused.
- **Three screens while loading questions:**
  - **Loading:** a placeholder card with the same shape as the game, so nothing jumps.
  - **Error:** a friendly message with **Try again** when the request fails (offline, server down, still rate-limited after the automatic retry).
  - **Empty:** a clear message with **Try again** when OpenTDB answers but sends no questions.
- **Offline questions:** the error and empty screens also offer the 10 built-in questions (5 cartoon, 5 anime) in `src/data/questions.ts`, in Arabic and English.
- **Scores** only live in memory while you play. Refreshing the page starts a new game.
- **No accounts and no shared leaderboard**: the only network request is fetching questions from OpenTDB.

## AI quiz mode

Next to the live questions, **AI mode ✨** lets the player type any topic and tap **Quiz me!** to get 5 questions about it.

- **How it works:** the browser sends only the topic to `/api/quiz` (`src/app/api/quiz/route.ts`). The server adds hidden instructions (`buildQuizInstructions` in `src/lib/aiQuiz.ts`) and asks a free OpenRouter model for exactly 5 questions as JSON, in English and Arabic, in the shape the game already uses.
- **Messy replies:** free models often send broken JSON. `parseAiQuiz` strips extra text, fixes known mistakes, rescues each question on its own, and returns an error instead of crashing.
- **Busy models:** it tries both free Gemmas with JSON mode first, then a free NVIDIA model twice.
- **Three screens:** loading ("Writing your questions…"), error (friendly message, Try again, and the status code in small text: 429 busy, 422 messy reply, 504 timeout, 502 other, 0 no connection), and the game.
- **Accuracy:** AI questions can be wrong. In testing, one quiz called Cristiano Ronaldo Brazilian (he's Portuguese).

## AI chat

A 💬 button opens a chat with an anime assistant (`google/gemma-4-31b-it:free` on [OpenRouter](https://openrouter.ai), with a free NVIDIA model as backup when Gemma is busy).

- **Fair play:** it knows the question on screen and gives hints, but won't reveal the answer until you've answered.
- **The key stays on the server:** the browser calls `/api/chat` (`src/app/api/chat/route.ts`), and only that route uses `OPENROUTER_API_KEY`. The models are fixed on the server, so nobody can switch to a paid one.
- **Setup:** put `OPENROUTER_API_KEY=...` in `.env.local` (git-ignored) and check it with `npm run check:openrouter`. For the live site, add the same variable in Vercel → Project → Settings → Environment Variables.
- **Limits:** free models allow about 50 requests a day per account, and they're often busy. They can also get facts wrong.

## Project structure

| Path | What it holds |
| --- | --- |
| `src/lib/opentdb.ts` | Fetches questions from OpenTDB and converts them to the game's format |
| `src/hooks/useTriviaQuestions.ts` | Loading state, fallback, and a new set on Play again |
| `src/data/opentdb/anime-easy.en.json` | Snapshot of OpenTDB's easy anime pool (English) |
| `src/data/opentdb/anime-easy.ar.json` | English → Arabic translations for that pool |
| `src/data/questions.ts` | 10 built-in fallback questions (cartoon + anime), in Arabic and English |
| `src/lib/triviaGame.ts` | Game rules as a pure reducer (no React) |
| `src/lib/i18n.ts` | UI text in both languages |
| `src/hooks/useTriviaGame.ts` | Connects the game rules to React |
| `src/components/` | Reusable UI: `QuestionCard`, `AnswerButton`, `ScoreBoard`, `ResultScreen`, ... |

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the app for production |
| `npm start` | Runs the production build |
| `npm run lint` | Checks the code with ESLint |
| `npm test` | Runs the unit tests once (Vitest) |
| `npm run test:watch` | Re-runs tests on every save |
| `npm run check:openrouter` | Check that the OpenRouter key in `.env.local` works (free, never prints the key) |
