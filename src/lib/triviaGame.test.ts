import { describe, expect, it } from "vitest";
import { gameReducer, INITIAL_GAME_STATE, type GameAction, type GameState } from "@/lib/triviaGame";

const TOTAL_QUESTIONS = 5;

// Replays a list of actions from the initial state, like a player would.
function play(actions: GameAction[], start: GameState = INITIAL_GAME_STATE): GameState {
  return actions.reduce(gameReducer, start);
}

const pickRight: GameAction = { type: "select", answerIndex: 1, correctIndex: 1 };
const pickWrong: GameAction = { type: "select", answerIndex: 0, correctIndex: 1 };
const next: GameAction = { type: "next", totalQuestions: TOTAL_QUESTIONS };

describe("gameReducer", () => {
  describe("select", () => {
    it("should add a point when the player picks the correct answer", () => {
      const state = play([pickRight]);
      expect(state.score).toBe(1);
      expect(state.selectedIndex).toBe(1);
    });

    it("should not add a point when the player picks a wrong answer", () => {
      const state = play([pickWrong]);
      expect(state.score).toBe(0);
      expect(state.selectedIndex).toBe(0);
    });

    it("should ignore a second click when the question is already answered", () => {
      const state = play([pickWrong, pickRight]);
      expect(state.score).toBe(0);
      expect(state.selectedIndex).toBe(0);
    });

    it("should not score twice when the correct answer is clicked twice", () => {
      expect(play([pickRight, pickRight]).score).toBe(1);
    });

    it("should ignore clicks when the game is finished", () => {
      const finished: GameState = { ...INITIAL_GAME_STATE, score: 2, isFinished: true };
      expect(play([pickRight], finished)).toEqual(finished);
    });
  });

  describe("next", () => {
    it("should stay on the same question when nothing is answered yet", () => {
      expect(play([next])).toEqual(INITIAL_GAME_STATE);
    });

    it("should move to the next question and clear the selection when answered", () => {
      const state = play([pickRight, next]);
      expect(state.currentIndex).toBe(1);
      expect(state.selectedIndex).toBeNull();
      expect(state.score).toBe(1);
    });

    it("should finish the game when the last question is answered", () => {
      const state = play([pickRight, next, pickRight, next, pickWrong, next, pickRight, next, pickWrong, next]);
      expect(state.isFinished).toBe(true);
      expect(state.currentIndex).toBe(TOTAL_QUESTIONS - 1);
      expect(state.score).toBe(3);
    });
  });

  describe("restart", () => {
    it("should reset score and position when the player plays again", () => {
      const state = play([pickRight, next, pickRight, { type: "restart" }]);
      expect(state).toEqual(INITIAL_GAME_STATE);
    });
  });
});
