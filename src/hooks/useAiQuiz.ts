"use client";

import { useState } from "react";
import type { TriviaQuestion } from "@/data/questions";

type AiQuizState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; code: number; error: string }
  | { status: "ready"; questions: TriviaQuestion[] };

// Asks our own /api/quiz route (which holds the API key) for 5 questions about a topic.
export function useAiQuiz() {
  const [state, setState] = useState<AiQuizState>({ status: "idle" });

  async function generate(topic: string) {
    setState({ status: "loading" });
    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const data: { questions?: TriviaQuestion[]; error?: string } = await response.json().catch(() => ({}));
      if (response.ok && data.questions?.length) {
        setState({ status: "ready", questions: data.questions });
      } else {
        setState({ status: "error", code: response.status, error: data.error ?? "unknown" });
      }
    } catch (error) {
      console.error("AI quiz request failed:", error);
      setState({ status: "error", code: 0, error: "network" }); // 0 = the request never got an answer
    }
  }

  return { ...state, generate, reset: () => setState({ status: "idle" }) };
}
