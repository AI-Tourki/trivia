// Pure game logic: no React, no DOM. Easy to unit test later.

export type GameState = {
  currentIndex: number;
  score: number;
  selectedIndex: number | null;
  isFinished: boolean;
};

export type GameAction =
  | { type: "select"; answerIndex: number; correctIndex: number }
  | { type: "next"; totalQuestions: number }
  | { type: "restart" };

export const INITIAL_GAME_STATE: GameState = {
  currentIndex: 0,
  score: 0,
  selectedIndex: null,
  isFinished: false,
};

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "select": {
      // Only the first click on a question counts.
      if (state.selectedIndex !== null || state.isFinished) return state;
      const isCorrect = action.answerIndex === action.correctIndex;
      return {
        ...state,
        selectedIndex: action.answerIndex,
        score: isCorrect ? state.score + 1 : state.score,
      };
    }
    case "next": {
      if (state.selectedIndex === null) return state;
      const isLastQuestion = state.currentIndex >= action.totalQuestions - 1;
      if (isLastQuestion) return { ...state, isFinished: true };
      return { ...state, currentIndex: state.currentIndex + 1, selectedIndex: null };
    }
    case "restart":
      return INITIAL_GAME_STATE;
  }
}
