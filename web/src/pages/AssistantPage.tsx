import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Bot, LoaderCircle, Send, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { sendAssistantMessage } from "../api/dashboard";
import { getErrorMessage } from "../api/client";
import { AIRobotMascot } from "../components/Illustrations";
import { PageHeader, Panel } from "../components/Primitives";
import type { AssistantSourceRef } from "../types";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: AssistantSourceRef[];
}

const INITIAL_PROMPTS = [
  "How has my mood changed this week?",
  "What should I focus on next?",
  "Summarize my recent diary themes",
];

export function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm your Intelligent E-Diary companion. Ask me about your mood trends, weekly themes, or upcoming tasks.",
    },
  ]);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_PROMPTS);

  const chatMutation = useMutation({
    mutationFn: sendAssistantMessage,
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: data.reply,
          sources: data.sources,
        },
      ]);
      if (data.suggestions.length) setSuggestions(data.suggestions);
    },
  });

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || chatMutation.isPending) return;
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", text: trimmed }]);
    setInput("");
    await chatMutation.mutateAsync(trimmed);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(input);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="YOUR REFLECTION PARTNER"
        title="AI Assistant"
        description="Ask questions grounded in your personal diary entries, mood check-ins, and tasks."
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_300px]">
        <Panel className="dash-card flex min-h-[520px] flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-purple-100 text-purple-600">
                    <Bot size={18} />
                  </span>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-[#6b3ee6] to-[#9864f1] text-white"
                      : "border border-[var(--ed-border)] bg-[var(--ed-surface-soft)]"
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--ed-border)] pt-2">
                      {msg.sources.map((src) => (
                        <Link
                          key={`${src.kind}-${src.id}`}
                          to={src.kind === "task" ? "/tasks" : src.kind === "mood" ? "/mood" : "/diary"}
                          className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700 hover:underline"
                        >
                          {src.kind}: {src.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {chatMutation.isPending && (
              <div className="flex items-center gap-2 text-xs text-muted">
                <LoaderCircle size={15} className="animate-spin text-purple-500" />
                Thinking through your journal…
              </div>
            )}

            {chatMutation.isError && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                {getErrorMessage(chatMutation.error)}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {suggestions.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void ask(prompt)}
                className="dash-pill-link text-xs"
              >
                <Sparkles size={12} /> {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
            <input
              aria-label="Ask AI Assistant"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your week, mood patterns, or tasks…"
              className="flex-1 rounded-2xl border border-[var(--ed-border)] bg-[var(--ed-surface)] px-4 py-3 text-sm outline-none focus:border-purple-400"
            />
            <button type="submit" disabled={chatMutation.isPending} className="dash-summary-cta mt-0 px-5">
              <Send size={16} />
              <span>Send</span>
            </button>
          </form>
        </Panel>

        <Panel className="dash-card flex flex-col items-center justify-center text-center">
          <AIRobotMascot className="h-48 w-36" />
          <h2 className="mt-2 text-base font-bold">Private & User-Scoped</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Responses are grounded only in your own diary entries, mood check-ins, and tasks. Mood
            reflections are supportive estimates, not medical advice.
          </p>
        </Panel>
      </div>
    </div>
  );
}
