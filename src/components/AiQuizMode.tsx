"use client";

import { useState } from "react";
import { UI_TEXT, type Locale } from "@/lib/i18n";
import { useAiQuiz } from "@/hooks/useAiQuiz";
import { AiQuizError } from "@/components/AiQuizError";
import { AiTopicForm } from "@/components/AiTopicForm";
import { QuestionsLoading } from "@/components/QuestionsLoading";
import { TriviaRound } from "@/components/TriviaRound";

// The whole AI flow: pick a topic → wait → play 5 AI questions (or see what went wrong).
export function AiQuizMode({ locale, onPlayLive }: { locale: Locale; onPlayLive: () => void }) {
  const [topic, setTopic] = useState("");
  const quiz = useAiQuiz();
  const start = () => quiz.generate(topic.trim());

  if (quiz.status === "loading") {
    return <QuestionsLoading locale={locale} message={UI_TEXT.aiWriting} hint={UI_TEXT.aiWritingHint} />;
  }

  if (quiz.status === "error") {
    return (
      <AiQuizError locale={locale} code={quiz.code} error={quiz.error} onTryAgain={start} onChangeTopic={quiz.reset} onPlayLive={onPlayLive} />
    );
  }

  if (quiz.status === "ready") {
    return (
      <>
        <p dir="auto" className="rounded-2xl border-[3px] border-ink bg-sun px-4 py-2 font-semibold text-ink">
          ✨ {UI_TEXT.aiTopic[locale]}: {topic}
        </p>
        <TriviaRound questions={quiz.questions} locale={locale} onPlayAgain={quiz.reset} />
      </>
    );
  }

  return <AiTopicForm locale={locale} topic={topic} onTopicChange={setTopic} onSubmit={start} />;
}
