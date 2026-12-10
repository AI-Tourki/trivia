"use client";

import { useState } from "react";
import { LOCALE_DIRECTION, UI_TEXT, type Locale } from "@/lib/i18n";
import { useTriviaQuestions } from "@/hooks/useTriviaQuestions";
import { LanguageToggle } from "@/components/LanguageToggle";
import { QuestionsLoading } from "@/components/QuestionsLoading";
import { QuestionsProblem } from "@/components/QuestionsProblem";
import { TriviaRound } from "@/components/TriviaRound";

export function TriviaGame() {
  const [locale, setLocale] = useState<Locale>("ar");
  const questions = useTriviaQuestions();

  return (
    <div lang={locale} dir={LOCALE_DIRECTION[locale]} className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-ink">🎌 {UI_TEXT.title[locale]}</h1>
          <p className="mt-1 text-base font-semibold text-ink/80">{UI_TEXT.category[locale]}</p>
        </div>
        <LanguageToggle locale={locale} onToggle={() => setLocale(locale === "ar" ? "en" : "ar")} />
      </header>

      {questions.status === "loading" && <QuestionsLoading locale={locale} />}

      {(questions.status === "error" || questions.status === "empty") && (
        <QuestionsProblem
          kind={questions.status}
          locale={locale}
          onTryAgain={questions.reload}
          onPlayOffline={questions.playOffline}
        />
      )}

      {questions.status === "ready" && (
        <>
          {questions.source === "offline" && (
            <p role="status" className="rounded-2xl border-[3px] border-ink bg-sun px-4 py-3 font-semibold text-ink">
              {UI_TEXT.offlineNotice[locale]}
            </p>
          )}
          <TriviaRound questions={questions.questions} locale={locale} onPlayAgain={questions.reload} />
        </>
      )}
    </div>
  );
}
