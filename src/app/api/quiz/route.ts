import { buildQuizInstructions, parseAiQuiz, parseTopic } from "@/lib/aiQuiz";
import { askOpenRouter } from "@/lib/openrouter";

// Free models sometimes write broken JSON (e.g. extra brackets) at random, so a messy reply is retried once.
const ATTEMPTS = 2;

// Turns a player's topic into 5 game questions. Server-only, so the OpenRouter key never reaches the browser.
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const topic = parseTopic(body);
  if (!topic) return Response.json({ error: "invalid_topic" }, { status: 400 });

  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    // 5 questions in two languages is about 1,500 tokens; free models are slow, so allow up to a minute.
    const result = await askOpenRouter(
      [
        { role: "system", content: buildQuizInstructions() },
        { role: "user", content: topic },
      ],
      3000,
      60_000,
    );
    if (!result.ok) return Response.json({ error: result.error }, { status: result.status });

    const quiz = parseAiQuiz(result.text);
    if (quiz.ok) return Response.json({ questions: quiz.questions });

    console.error(`AI quiz reply unusable (attempt ${attempt}):`, quiz.reason, result.model, result.text.slice(-200));
    if (attempt === ATTEMPTS) return Response.json({ error: "messy_reply", reason: quiz.reason }, { status: 422 });
  }
}
