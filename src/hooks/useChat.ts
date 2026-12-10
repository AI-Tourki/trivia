"use client";

import { useState } from "react";
import type { ChatMessage, ChatQuestion } from "@/lib/chat";

export type ChatError = "busy" | "daily_limit" | "failed" | null;

// Holds the conversation and sends it to our own /api/chat route (never to OpenRouter directly,
// so the API key stays on the server).
export function useChat(question: ChatQuestion | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<ChatError>(null);

  async function send(text: string) {
    const content = text.trim();
    if (!content || isSending) return;

    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(history);
    setIsSending(true);
    setError(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, question }),
      });
      const data: { reply?: string; error?: string } = await response.json().catch(() => ({}));
      if (response.ok && data.reply) {
        setMessages([...history, { role: "assistant", content: data.reply }]);
      } else {
        if (data.error === "daily_limit") setError("daily_limit");
        else setError(response.status === 429 ? "busy" : "failed");
      }
    } catch (fetchError) {
      console.error("Chat request failed:", fetchError);
      setError("failed");
    } finally {
      setIsSending(false);
    }
  }

  return { messages, isSending, error, send };
}
