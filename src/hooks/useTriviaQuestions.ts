"use client";

import { useEffect, useState } from "react";
import { FALLBACK_QUESTIONS, type TriviaQuestion } from "@/data/questions";
import { fetchOpenTdbQuestions } from "@/lib/opentdb";

type QuestionsState =
  | { status: "loading" }
  | { status: "ready"; questions: TriviaQuestion[]; source: "api" | "fallback" };

// React dev mode runs effects twice; sharing the pending request stops the
// second run from tripping OpenTDB's 5-second rate limit.
let pendingRequest: Promise<TriviaQuestion[]> | null = null;

function loadQuestionsOnce(): Promise<TriviaQuestion[]> {
  pendingRequest ??= fetchOpenTdbQuestions().finally(() => {
    pendingRequest = null;
  });
  return pendingRequest;
}

export function useTriviaQuestions() {
  const [state, setState] = useState<QuestionsState>({ status: "loading" });
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    loadQuestionsOnce()
      .then((questions) => {
        if (questions.length === 0) throw new Error("OpenTDB returned no usable questions");
        if (isCurrent) setState({ status: "ready", questions, source: "api" });
      })
      .catch((error: unknown) => {
        console.error("Falling back to built-in questions:", error);
        if (isCurrent) setState({ status: "ready", questions: FALLBACK_QUESTIONS, source: "fallback" });
      });
    return () => {
      isCurrent = false;
    };
  }, [requestId]);

  const reload = () => {
    setState({ status: "loading" });
    setRequestId((id) => id + 1);
  };

  return { ...state, reload };
}
