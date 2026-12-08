# Trivia

A single-player trivia game for the web, in Arabic and English.

Category: **Entertainment: Cartoon & Animations**.

## Features

- Single player, 5 questions, 4 answers each
- Instant right/wrong feedback after every answer, with the correct answer shown
- Score always visible, with a progress bar
- Final score screen with a **Play again** button
- Arabic (right-to-left, default) and English (left-to-right), switchable at any time

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript for the frontend
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Vercel](https://vercel.com) for deployment

### No database

This project does **not** use a database or a backend service.

- **Questions** are stored in the code in `src/data/questions.ts`, so adding or editing a question means a code change and a redeploy.
- **Scores** only live in memory while you play. Refreshing the page starts a new game.
- **No accounts and no shared leaderboard**: nothing is sent to a server.

## Project structure

| Path | What it holds |
| --- | --- |
| `src/data/questions.ts` | The 5 questions, in Arabic and English |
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
