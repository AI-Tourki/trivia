"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ChatError } from "@/hooks/useChat";
import { UI_TEXT, type Locale, type LocalizedText } from "@/lib/i18n";
import { MAX_MESSAGE_CHARS, type ChatMessage } from "@/lib/chat";

type ChatPanelProps = {
  locale: Locale;
  messages: ChatMessage[];
  isSending: boolean;
  error: ChatError;
  onSend: (text: string) => void;
  onClose: () => void;
};

const BUBBLE = {
  user: "self-end bg-sun",
  assistant: "self-start bg-sky-100",
};

const CHAT_ERROR_TEXT: Record<NonNullable<ChatError>, LocalizedText> = {
  busy: UI_TEXT.chatBusy,
  daily_limit: UI_TEXT.chatDailyLimit,
  failed: UI_TEXT.chatError,
};

export function ChatPanel({ locale, messages, isSending, error, onSend, onClose }: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const listEnd = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Braces matter: an effect may only return a cleanup function, and scrollIntoView() returns a Promise in newer browsers.
  useEffect(() => {
    input.current?.focus();
  }, []);
  useEffect(() => {
    listEnd.current?.scrollIntoView({ block: "end" });
  }, [messages, isSending, error]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSend(draft);
    setDraft("");
  }

  return (
    <section
      role="dialog"
      aria-label={UI_TEXT.chatTitle[locale]}
      className="flex h-[min(32rem,75vh)] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border-[3px] border-ink bg-white shadow-cartoon-lg"
    >
      <header className="flex items-center justify-between border-b-[3px] border-ink bg-coral px-4 py-2 text-white">
        <h2 className="text-lg font-bold">🤖 {UI_TEXT.chatTitle[locale]}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={UI_TEXT.chatClose[locale]}
          className="flex size-11 items-center justify-center rounded-full text-2xl hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
        >
          ×
        </button>
      </header>

      <div aria-live="polite" className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
        <p className={`max-w-[85%] rounded-2xl px-3 py-2 leading-relaxed text-ink ${BUBBLE.assistant}`}>
          {UI_TEXT.chatGreeting[locale]}
        </p>
        {messages.map((message, i) => (
          <p
            key={i}
            dir="auto"
            className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 leading-relaxed text-ink ${BUBBLE[message.role]}`}
          >
            {message.content}
          </p>
        ))}
        {isSending && <p className="self-start text-sm font-semibold text-ink/60">{UI_TEXT.chatThinking[locale]}</p>}
        {error && (
          <p role="alert" className="rounded-2xl bg-red-100 px-3 py-2 text-sm font-semibold text-red-800">
            {CHAT_ERROR_TEXT[error][locale]}
          </p>
        )}
        <div ref={listEnd} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t-[3px] border-ink p-3">
        <input
          ref={input}
          dir="auto"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={MAX_MESSAGE_CHARS}
          placeholder={UI_TEXT.chatPlaceholder[locale]}
          aria-label={UI_TEXT.chatPlaceholder[locale]}
          className="min-h-11 min-w-0 flex-1 rounded-full border-2 border-ink px-4 text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
        />
        <button
          type="submit"
          disabled={isSending || !draft.trim()}
          className="min-h-11 rounded-full border-2 border-ink bg-sun px-4 font-bold text-ink disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
        >
          {UI_TEXT.chatSend[locale]}
        </button>
      </form>
      <p className="pb-2 text-center text-xs text-ink/60">{UI_TEXT.chatDisclaimer[locale]}</p>
    </section>
  );
}
