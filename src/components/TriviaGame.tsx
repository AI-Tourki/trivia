"use client";

import { useState } from "react";
import { CARTOON_QUESTIONS } from "@/data/questions";
import { LOCALE_DIRECTION, UI_TEXT, type Locale } from "@/lib/i18n";
import { useTriviaGame } from "@/hooks/useTriviaGame";
import { CartoonButton } from "@/components/CartoonButton";
import { LanguageToggle } from "@/components/LanguageToggle";
import { QuestionCard } from "@/components/QuestionCard";
import { ResultScreen } from "@/components/ResultScreen";
import { ScoreBoard } from "@/components/ScoreBoard";

export function TriviaGame() {
  const [locale, setLocale] = useState<Locale>("ar");
  const game = useTriviaGame(CARTOON_QUESTIONS);
  const answeredCount = game.isFinished ? game.totalQuestions : game.currentIndex + (game.hasAnswered ? 1 : 0);

  return (
    <div lang={locale} dir={LOCALE_DIRECTION[locale]} className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-ink">🎨 {UI_TEXT.title[locale]}</h1>
          <p className="mt-1 text-base font-semibold text-ink/80">{UI_TEXT.category[locale]}</p>
        </div>
        <LanguageToggle locale={locale} onToggle={() => setLocale(locale === "ar" ? "en" : "ar")} />
      </header>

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
          onPlayAgain={game.restart}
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
    </div>
  );
}
