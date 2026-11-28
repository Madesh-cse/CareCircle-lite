
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import {
  AlertCircle,
  ArrowUp,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ListTodo,
  Sparkles,
  Square,
  SquarePen,
  type LucideIcon,
} from "lucide-react";

import { streamAssistantAnswer } from "../services/assistantService";
import type { ChatMessage } from "../types/assistant";
import AssistantMessage from "../components/assistant/AssistantMessage";

const RECIPIENT_ID = 1;

const suggestions: {
  text: string;
  icon: LucideIcon;
  tint: string;
}[] = [
  {
    text: "What tasks need attention today?",
    icon: ListTodo,
    tint: "bg-amber-50 text-amber-600",
  },
  {
    text: "Which tasks are overdue?",
    icon: AlertCircle,
    tint: "bg-red-50 text-red-600",
  },
  {
    text: "What has been completed today?",
    icon: CheckCircle2,
    tint: "bg-emerald-50 text-emerald-600",
  },
  {
    text: "Summarize today's care schedule.",
    icon: CalendarDays,
    tint: "bg-sky-50 text-sky-600",
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1.5 py-2" aria-label="Thinking">
      <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.3s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.15s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400" />
    </span>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Automatically scroll to the latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Automatically resize the message input.
  useEffect(() => {
    const element = textareaRef.current;

    if (!element) return;

    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 200)}px`;
  }, [question]);

  // Send a question and stream the assistant response.
  const handleSend = async (
    event?: FormEvent<HTMLFormElement>,
    suggestedQuestion?: string
  ) => {
    event?.preventDefault();

    const currentQuestion = (suggestedQuestion ?? question).trim();

    if (
      currentQuestion.length < 3 ||
      currentQuestion.length > 1000 ||
      streaming
    ) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: currentQuestion,
      timestamp: new Date(),
    };

    const assistantMessageId = crypto.randomUUID();

    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
      assistantMessage,
    ]);

    setQuestion("");
    setError(null);
    setLatency(null);
    setStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await streamAssistantAnswer(
        {
          recipient_id: RECIPIENT_ID,
          question: currentQuestion,
        },
        {
          // Append each incoming SSE token.
          onChunk: (content) => {
            setMessages((previous) =>
              previous.map((message) =>
                message.id === assistantMessageId
                  ? {
                      ...message,
                      content: message.content + content,
                    }
                  : message
              )
            );
          },

          // Receive response generation metadata.
          onComplete: (metadata) => {
            setLatency(metadata.latency_ms);
          },
        },
        controller.signal
      );
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      console.error("AI assistant request failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to get an AI response. Please try again."
      );

      setMessages((previous) =>
        previous.filter(
          (message) =>
            message.id !== assistantMessageId ||
            message.content.length > 0
        )
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setStreaming(false);
      }
    }
  };

  // Enter sends; Shift + Enter creates a new line.
  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  // Stop the current response generation.
  const handleStop = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setStreaming(false);
  };

  // Start a fresh conversation.
  const handleNewChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    setMessages([]);
    setQuestion("");
    setError(null);
    setLatency(null);
    setStreaming(false);

    textareaRef.current?.focus();
  };

  // Copy the assistant response.
  const handleCopy = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(message.content);

      setCopiedId(message.id);

      window.setTimeout(() => {
        setCopiedId(null);
      }, 1800);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const lastMessageId = messages[messages.length - 1]?.id;

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white">
      {/* Assistant Header */}
      <header className="z-10 flex shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20">
            <Bot size={22} />
          </div>

          <div>
            <h1 className="font-bold leading-tight text-gray-900">
              AI Care Assistant
            </h1>

            <p className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>

              Online · Powered by CareCircle AI
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 md:flex">
            <Sparkles size={14} />
            Today's care context
          </div>

          <button
            type="button"
            onClick={handleNewChat}
            disabled={messages.length === 0 && !streaming}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SquarePen size={16} />
            <span className="hidden sm:inline">New chat</span>
          </button>
        </div>
      </header>

      {/* Scrollable Chat Area */}
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col px-4 py-6 sm:px-8 lg:px-10">
          {messages.length === 0 ? (
            /* Welcome Screen */
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-br from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-500/25">
                <Sparkles size={30} />
              </div>

              <h2 className="bg-linear-to-r from-emerald-600 to-teal-500 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
                {getGreeting()}
              </h2>

              <p className="mt-2 text-xl font-semibold text-gray-900 sm:text-2xl">
                How can I help today?
              </p>

              <p className="mt-3 max-w-md text-sm text-gray-500">
                Ask me about today's care tasks, overdue responsibilities
                and completed activities.
              </p>

              {/* Suggested Questions */}
              <div className="mt-8 grid w-full max-w-3xl gap-3 sm:grid-cols-2">
                {suggestions.map((suggestion) => {
                  const Icon = suggestion.icon;

                  return (
                    <button
                      key={suggestion.text}
                      type="button"
                      disabled={streaming}
                      onClick={() =>
                        void handleSend(undefined, suggestion.text)
                      }
                      className="group flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg disabled:opacity-50"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${suggestion.tint}`}
                      >
                        <Icon size={19} />
                      </span>

                      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                        {suggestion.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Conversation Messages */
            <div className="mx-auto w-full max-w-4xl space-y-8 py-4">
              {messages.map((message) => {
                const isUser = message.role === "user";
                const isLast = message.id === lastMessageId;

                if (isUser) {
                  return (
                    <div key={message.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-3xl rounded-br-md bg-linear-to-br from-emerald-600 to-teal-600 px-5 py-3 text-[15px] leading-7 text-white shadow-md shadow-emerald-600/15 sm:max-w-[75%]">
                        <p className="whitespace-pre-wrap">
                          {message.content}
                        </p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={message.id}
                    className="flex items-start gap-3 sm:gap-4"
                  >
                    {/* Assistant Avatar */}
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20">
                      <Bot size={19} />
                    </div>

                    {/* Assistant Response */}
                    <div className="min-w-0 flex-1">
                      {message.content ? (
                        <AssistantMessage
                          content={message.content}
                          isStreaming={streaming && isLast}
                        />
                      ) : (
                        <TypingDots />
                      )}

                      {/* Response Actions */}
                      {message.content &&
                        !(streaming && isLast) && (
                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleCopy(message)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                            >
                              {copiedId === message.id ? (
                                <>
                                  <Check
                                    size={14}
                                    className="text-emerald-600"
                                  />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy size={14} />
                                  Copy
                                </>
                              )}
                            </button>
                          </div>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="mx-auto mt-6 flex w-full max-w-lg items-center gap-2 rounded-2xl border border-red-100 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle size={17} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Response Latency */}
          {latency !== null && !streaming && (
            <div className="mt-6 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-3 py-1 text-xs text-gray-400">
                <Clock size={13} />
                Response generated in {(latency / 1000).toFixed(2)} seconds
              </span>
            </div>
          )}

          <div ref={messagesEndRef} className="scroll-mb-44" />
        </div>
      </main>

      {/* Bottom Message Composer */}
      <form
        onSubmit={handleSend}
        className="z-10 shrink-0 border-t border-gray-100 bg-white px-4 pb-4 pt-3 sm:px-6"
      >
        <div className="mx-auto w-full max-w-5xl">
          <div className="flex items-end gap-2 rounded-3xl border border-gray-200 bg-white p-2 pl-4 shadow-lg shadow-gray-200/60 transition focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-100">
            <textarea
              ref={textareaRef}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about today's care tasks..."
              rows={1}
              maxLength={1000}
              disabled={streaming}
              className="max-h-50 min-h-11 flex-1 resize-none bg-transparent py-3 text-[15px] text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-60"
            />

            {streaming ? (
              <button
                type="button"
                onClick={handleStop}
                aria-label="Stop generating"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white transition hover:bg-gray-700"
              >
                <Square size={15} fill="currentColor" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={question.trim().length < 3}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/25 transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                <ArrowUp size={20} />
              </button>
            )}
          </div>

          {/* Input Information */}
          <div className="mt-2 flex items-center justify-between px-2 text-xs text-gray-400">
            <span>Enter to send · Shift + Enter for a new line</span>
            <span>{question.length}/1000</span>
          </div>

          <p className="mt-1 text-center text-xs text-gray-400">
            AI responses are based on today's care information. Always
            verify important care decisions.
          </p>
        </div>
      </form>
    </div>
  );
}
