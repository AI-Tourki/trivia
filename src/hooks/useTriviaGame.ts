"use client";

import { useReducer } from "react";
import type { TriviaQuestion } from "@/data/questions";
import { gameReducer, INITIAL_GAME_STATE } from "@/lib/triviaGame";

export function useTriviaGame(questions: TriviaQuestion[]) {
  const [state, dispatch] = useReducer(gameReducer, INITIAL_GAME_STATE);
  const currentQuestion = questions[state.currentIndex];

  return {
    ...state,
    currentQuestion,
    totalQuestions: questions.length,
    hasAnswered: state.selectedIndex !== null,
    isLastQuestion: state.currentIndex === questions.length - 1,
    selectAnswer: (answerIndex: number) =>
      dispatch({ type: "select", answerIndex, correctIndex: currentQuestion.correctIndex }),
    goToNext: () => dispatch({ type: "next", totalQuestions: questions.length }),
    restart: () => dispatch({ type: "restart" }),
  };
}
