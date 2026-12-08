# Trivia

A single-player trivia game for the web, in Arabic and English.

## Status

🚧 Early development: the project is being set up and there is no playable version yet.

## Features (planned)

- Single player
- Arabic (right-to-left) and English (left-to-right)

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript for the frontend
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Vercel](https://vercel.com) for deployment

### No database

This project does **not** use a database or a backend service.

- **Questions** are stored in the code as a TypeScript file, so adding or editing a question means a code change and a redeploy.
- **Scores** are only saved in the player's browser (`localStorage`), so they stay on that device and are lost if the browser data is cleared.
- **No accounts and no shared leaderboard**: nothing is sent to a server.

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
