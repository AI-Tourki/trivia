"use client";

import { useState } from "react";
import { UI_TEXT, type Locale } from "@/lib/i18n";
import type { ChatQuestion } from "@/lib/chat";
import { useChat } from "@/hooks/useChat";
import { ChatPanel } from "@/components/ChatPanel";

type ChatWidgetProps = {
  locale: Locale;
  question: ChatQuestion | null;
};

// A round button in the bottom corner (bottom-left in Arabic, bottom-right in English) that opens the chat.
export function ChatWidget({ locale, question }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const chat = useChat(question);

  return (
    <div className="fixed bottom-4 end-4 z-20 flex flex-col items-end gap-3">
      {isOpen && (
        <ChatPanel
          locale={locale}
          messages={chat.messages}
          isSending={chat.isSending}
          error={chat.error}
          onSend={chat.send}
          onClose={() => setIsOpen(false)}
        />
      )}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={UI_TEXT.chatOpen[locale]}
          className="flex size-16 items-center justify-center rounded-full border-[3px] border-ink bg-coral text-3xl shadow-cartoon transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
        >
          💬
        </button>
      )}
    </div>
  );
}
