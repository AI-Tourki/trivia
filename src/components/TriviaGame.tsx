"use client";

import { useState } from "react";
import { LOCALE_DIRECTION, UI_TEXT, type Locale } from "@/lib/i18n";
import { useTriviaQuestions } from "@/hooks/useTriviaQuestions";
import { AiQuizMode } from "@/components/AiQuizMode";
import { LanguageToggle } from "@/components/LanguageToggle";
import { QuestionsLoading } from "@/components/QuestionsLoading";
import { QuestionsProblem } from "@/components/QuestionsProblem";
import { TriviaRound } from "@/components/TriviaRound";

export function TriviaGame() {
  const [locale, setLocale] = useState<Locale>("ar");
  const [mode, setMode] = useState<"live" | "ai">("live");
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

      <div role="group" className="grid grid-cols-2 gap-2 rounded-full border-[3px] border-ink bg-white p-1 shadow-cartoon">
        {(["live", "ai"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            onClick={() => setMode(option)}
            className="min-h-11 rounded-full px-4 font-bold text-ink transition-colors duration-200 aria-pressed:bg-sun hover:bg-sky-50 aria-pressed:hover:bg-sun focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
          >
            {option === "live" ? UI_TEXT.modeLive[locale] : UI_TEXT.modeAi[locale]}
          </button>
        ))}
      </div>

      {mode === "ai" && <AiQuizMode locale={locale} onPlayLive={() => setMode("live")} />}

      {mode === "live" && questions.status === "loading" && <QuestionsLoading locale={locale} />}

      {mode === "live" && (questions.status === "error" || questions.status === "empty") && (
        <QuestionsProblem
          kind={questions.status}
          locale={locale}
          onTryAgain={questions.reload}
          onPlayOffline={questions.playOffline}
        />
      )}

      {mode === "live" && questions.status === "ready" && (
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
