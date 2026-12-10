"use client";

import { useId, type FormEvent } from "react";
import { UI_TEXT, type Locale } from "@/lib/i18n";
import { MAX_TOPIC_CHARS } from "@/lib/aiQuiz";
import { CartoonButton } from "@/components/CartoonButton";

type AiTopicFormProps = {
  locale: Locale;
  topic: string;
  onTopicChange: (topic: string) => void;
  onSubmit: () => void;
};

export function AiTopicForm({ locale, topic, onTopicChange, onSubmit }: AiTopicFormProps) {
  const inputId = useId();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (topic.trim()) onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border-[3px] border-ink bg-white p-6 shadow-cartoon-lg">
      <label htmlFor={inputId} className="text-2xl font-bold text-ink">
        ✨ {UI_TEXT.aiTopicLabel[locale]}
      </label>
      <input
        id={inputId}
        dir="auto"
        value={topic}
        onChange={(event) => onTopicChange(event.target.value)}
        maxLength={MAX_TOPIC_CHARS}
        placeholder={UI_TEXT.aiTopicPlaceholder[locale]}
        className="mt-4 min-h-12 w-full rounded-2xl border-[3px] border-ink px-4 text-lg text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
      />
      <div className="mt-6 flex justify-center">
        <CartoonButton type="submit" disabled={!topic.trim()} className="disabled:cursor-not-allowed disabled:opacity-50">
          {UI_TEXT.aiQuizMe[locale]}
        </CartoonButton>
      </div>
      <p className="mt-4 text-center text-xs text-ink/60">{UI_TEXT.aiDisclaimer[locale]}</p>
    </form>
  );
}
