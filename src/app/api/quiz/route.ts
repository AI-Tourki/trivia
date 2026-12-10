import { buildQuizInstructions, parseAiQuiz, parseTopic } from "@/lib/aiQuiz";
import { CHAT_MODEL } from "@/lib/chat";
import { askOpenRouter } from "@/lib/openrouter";

// Tried in order. Free models are often busy, and in testing they sometimes wrote broken JSON.
// 1. Both free Gemmas with JSON mode, where the provider guarantees valid JSON.
// 2. If they're busy or messy: NVIDIA, which has no JSON mode, so parseAiQuiz repairs its known mistakes.
//    In testing about half its replies had fewer than 5 usable questions, so it gets a second try.
// (meta/muse-ember-1.1:free has JSON mode too, but refuses to run with reasoning off, which fails the whole request.)
const STRATEGIES = [
  { model: CHAT_MODEL, fallbackModels: ["google/gemma-4-26b-a4b-it:free"], json: true },
  { model: "nvidia/nemotron-3.5-lightning:free", fallbackModels: [], json: false },
  { model: "nvidia/nemotron-3.5-lightning:free", fallbackModels: [], json: false },
];

// Turns a player's topic into 5 game questions. Server-only, so the OpenRouter key never reaches the browser.
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const topic = parseTopic(body);
  if (!topic) return Response.json({ error: "invalid_topic" }, { status: 400 });

  let failure = { status: 502, error: "upstream", reason: "" };
  for (const strategy of STRATEGIES) {
    // 5 questions in two languages is about 1,500 tokens; free models are slow, so allow up to a minute.
    const result = await askOpenRouter(
      [
        { role: "system", content: buildQuizInstructions() },
        { role: "user", content: topic },
      ],
      { maxTokens: 3000, timeoutMs: 60_000, ...strategy },
    );
    if (!result.ok) {
      // The daily limit is shared by every free model, so trying the backups would only fail again.
      const final = result.status === 400 || result.status === 503 || result.error === "daily_limit";
      if (final) return Response.json({ error: result.error }, { status: result.status });
      failure = { status: result.status, error: result.error, reason: "" };
      continue; // busy, timeout or upstream: try the next model
    }

    const quiz = parseAiQuiz(result.text);
    if (quiz.ok) return Response.json({ questions: quiz.questions });
    console.error("AI quiz reply unusable:", quiz.reason, result.model, result.text.slice(-200));
    failure = { status: 422, error: "messy_reply", reason: quiz.reason };
  }
  return Response.json(failure, { status: failure.status });
}
