import type { TriviaQuestion } from "@/data/questions";
import { UI_TEXT, type Locale } from "@/lib/i18n";
import { useTriviaGame } from "@/hooks/useTriviaGame";
import { CartoonButton } from "@/components/CartoonButton";
import { QuestionCard } from "@/components/QuestionCard";
import { ResultScreen } from "@/components/ResultScreen";
import { ScoreBoard } from "@/components/ScoreBoard";

type TriviaRoundProps = {
  questions: TriviaQuestion[];
  locale: Locale;
  onPlayAgain: () => void;
};

// One game from first question to final score. Mounted fresh for every set of questions.
export function TriviaRound({ questions, locale, onPlayAgain }: TriviaRoundProps) {
  const game = useTriviaGame(questions);
  const answeredCount = game.isFinished ? game.totalQuestions : game.currentIndex + (game.hasAnswered ? 1 : 0);

  return (
    <>
      <ScoreBoard
        score={game.score}
        totalQuestions={game.totalQuestions}
        answeredCount={answeredCount}
        locale={locale}
      />

      {game.isFinished ? (
        <ResultScreen
          score={game.score}
          totalQuestions={game.totalQuestions}
          locale={locale}
          onPlayAgain={onPlayAgain}
        />
      ) : (
        <>
          <QuestionCard
            key={game.currentQuestion.id}
            question={game.currentQuestion}
            questionNumber={game.currentIndex + 1}
            totalQuestions={game.totalQuestions}
            selectedIndex={game.selectedIndex}
            locale={locale}
            onSelectAnswer={game.selectAnswer}
          />
          {game.hasAnswered && (
            <CartoonButton className="self-center" onClick={game.goToNext}>
              {game.isLastQuestion ? UI_TEXT.seeResults[locale] : UI_TEXT.next[locale]}
              <span aria-hidden="true" className="rtl:-scale-x-100">
                →
              </span>
            </CartoonButton>
          )}
        </>
      )}
    </>
  );
}
