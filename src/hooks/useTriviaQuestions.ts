"use client";

import { useEffect, useState } from "react";
import { FALLBACK_QUESTIONS, type TriviaQuestion } from "@/data/questions";
import { fetchOpenTdbQuestions } from "@/lib/opentdb";

type QuestionsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "empty" }
  | { status: "ready"; questions: TriviaQuestion[]; source: "api" | "offline" };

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
        if (!isCurrent) return;
        setState(questions.length === 0 ? { status: "empty" } : { status: "ready", questions, source: "api" });
      })
      .catch((error: unknown) => {
        console.error("Could not load questions from OpenTDB:", error);
        if (isCurrent) setState({ status: "error" });
      });
    return () => {
      isCurrent = false;
    };
  }, [requestId]);

  const reload = () => {
    setState({ status: "loading" });
    setRequestId((id) => id + 1);
  };

  const playOffline = () => setState({ status: "ready", questions: FALLBACK_QUESTIONS, source: "offline" });

  return { ...state, reload, playOffline };
}
