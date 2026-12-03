import { useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Loader2, RotateCcw, Send } from "lucide-react";
import type {
  CareerPathRecommendation,
  CareerRoadmap,
  MentorMessage,
  StudentProfile,
} from "../types/career";
import { sendMentorMessage } from "../services/api";

interface MentorViewProps {
  profile: StudentProfile;
  career: CareerPathRecommendation;
  roadmap: CareerRoadmap;
  currentWeekNumber: number;
  completedCount: number;
  totalTasks: number;
  messages: MentorMessage[];
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onAppendMessages: (msgs: MentorMessage[]) => void;
  onClearHistory: () => void;
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        const cleanText = trimmed.replace(/\*\*(.*?)\*\*/g, "$1");
        if (cleanText.startsWith("- ") || cleanText.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-[#36B5A2] mt-0.5">•</span>
              <span>{cleanText.slice(2)}</span>
            </div>
          );
        }
        return <p key={idx}>{cleanText}</p>;
      })}
    </div>
  );
}

export function MentorView({
  profile,
  career,
  roadmap,
  currentWeekNumber,
  completedCount,
  totalTasks,
  messages,
  pendingPrompt,
  onConsumePendingPrompt,
  onAppendMessages,
  onClearHistory,
}: MentorViewProps) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const starterQuestions = [
    `What portfolio project should I build first for ${career.title}?`,
    `Explain how to bridge my skill gaps in ${profile.dailyTime} per day.`,
    `How do I prepare for beginner internships in ${career.title}?`,
    `Review my Week ${currentWeekNumber} focus and suggest study tips.`,
  ];

  const roadmapContext = `Currently in Week ${currentWeekNumber} of 4 (${
    roadmap.weeks.find((w) => w.weekNumber === currentWeekNumber)?.title || ""
  }). Completed ${completedCount} of ${totalTasks} tasks.`;

  const submitQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError(null);
    setInput("");

    const userMsg: MentorMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    onAppendMessages([userMsg]);
    setSending(true);

    try {
      const replyText = await sendMentorMessage({
        profile,
        selectedCareerTitle: career.title,
        roadmapContext,
        history: nextHistory,
        userMessage: trimmed,
      });

      const assistantMsg: MentorMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: replyText,
        timestamp: new Date().toISOString(),
      };
      onAppendMessages([assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach your AI Career Mentor. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      const q = pendingPrompt;
      onConsumePendingPrompt();
      void submitQuestion(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] md:h-[calc(100vh-7rem)] min-h-[480px]">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10 shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#9B8AFB]">
            <Bot className="w-4 h-4" />
            <span>AI Career Mentor · Context-Aware</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            Guidance for {career.title}
          </h1>
          <p className="text-xs text-slate-400">
            Tailored to your {profile.educationLevel} profile, {profile.dailyTime} daily schedule,
            and Week {currentWeekNumber} progress.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#1D3345] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto py-5 space-y-4 pr-1">
        {messages.length === 0 ? (
          <div className="space-y-6 py-4">
            <div className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 space-y-2">
              <p className="font-display font-semibold text-base text-white">
                Hi {profile.displayName || "there"}, how can I help today?
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Ask me about your 30-day roadmap, which skills to prioritize, beginner project ideas,
                resume structure, or interview prep. I know your saved profile and won&apos;t invent
                unverified vacancies or deadlines.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-400">Suggested questions</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {starterQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => submitQuestion(q)}
                    className="min-h-[48px] p-3.5 rounded-xl bg-[#1D3345] border border-white/10 hover:border-[#9B8AFB]/60 text-left text-xs sm:text-sm text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 ${
                    isUser
                      ? "bg-[#36B5A2] text-[#101C2C] font-medium"
                      : "bg-[#1D3345] border border-white/10 text-slate-100"
                  }`}
                >
                  {isUser ? (
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  ) : (
                    <FormattedMessage content={msg.content} />
                  )}
                </div>
              </div>
            );
          })
        )}

        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl px-4 py-3 bg-[#1D3345] border border-white/10 text-slate-300 text-sm inline-flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#9B8AFB]" />
              <span>Thinking about your question...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-400/30 flex items-start gap-2.5 text-xs sm:text-sm text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitQuestion(input);
        }}
        className="pt-3 border-t border-white/10 shrink-0 flex items-center gap-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about skills, projects, interviews, or next steps..."
          maxLength={1200}
          disabled={sending}
          className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#1D3345] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#9B8AFB]"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          aria-label="Send message to AI Mentor"
          className="min-h-[48px] min-w-[48px] px-4 rounded-xl bg-[#9B8AFB] hover:bg-[#8975fa] text-[#101C2C] font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
