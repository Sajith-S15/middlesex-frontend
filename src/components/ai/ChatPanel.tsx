"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

interface Message {
  id: number;
  role: "user" | "ai";
  text: string;
}

const defaultQuickQuestions = [
  "What should our game plan be today?",
  "What are the key risks to watch?",
  "How should I approach the first 6 overs?",
  "Give me a simple 3-step plan for this match.",
];

const aiResponses: { [key: string]: string } = {
  "How do I play against Ahmed Khan's pace?":
    "Ahmed Khan is a right-arm fast bowler with an economy of 3.2 this season. Key tips: (1) Watch his first 2 overs—he uses hard length to rush you. (2) Make your scoring plan simple: one safe option (straight + singles) and repeat it. (3) Respect the yorker at the death: set up early and look to get inside the line. (4) If he goes short, roll wrists—don’t chase width.",
  "Analyze my last 5 innings":
    "Your last 5 innings: 78, 45, 62, 81, 38. Pattern: you’re consistently getting starts, with two big conversions. To level up: (1) tighten your ‘after 40’ routine (focus reset every over), (2) identify one boundary option you trust and delay high-risk shots, (3) when spin comes on, prioritise rotation (1s/2s) to avoid dot-ball pressure.",
  "Opposition team strengths & weaknesses":
    "Quick opposition profile: stronger top order + controlled new-ball spells, but they can leak runs in middle overs if you rotate strike. If you bowl: build dot-ball pressure early and attack their #4–#6 with changes of pace. If you bat: win the first 12 balls, then target the weaker middle-over options with calculated boundary shots.",
  "My batting form vs bowling form":
    "Based on your profile, you’re delivering more impact with your primary role. The best next step is to protect your strengths: pick one micro-skill to improve (e.g., strike rotation vs spin or first-spell accuracy) and measure it over the next 2 matches. Small improvements compound fast.",
  "What should I improve this week based on my role?":
    "Focus on one role-specific habit this week. BAT: improve first-12-ball control and strike rotation. BOWL: hit one consistent hard-length channel and track dot balls. WK: sharpen take-and-release speed plus communication calls. AR: split sessions between your primary skill and one support skill so both remain match-ready.",
  "Which teammate is in best form for next match?":
    "Use a simple form lens: last-5 contribution, role fit for the opposition, and consistency under pressure. Pick the teammate with the strongest repeatable output in those three factors, not just one big recent performance.",
  "Who is my best partner in batting/bowling?":
    "Best partnership comes from complementary styles. In batting, pair an anchor with a pressure-releaser. In bowling, pair a control bowler with a wicket-taking option. Choose pairs that reduce dot-ball pressure and force errors in alternate overs.",
};

interface ChatPanelProps {
  contextLabel?: string;
  quickQuestions?: string[];
  prefillQuestion?: string | null;
  selectedMatchId?: string;
  onSelectMatch?: (matchId: string) => void;
  matchOptions?: Array<{
    id: string;
    label: string;
    status: "live" | "upcoming" | "complete";
  }>;
}

export function ChatPanel({
  contextLabel,
  quickQuestions,
  prefillQuestion,
  selectedMatchId,
  onSelectMatch,
  matchOptions,
}: ChatPanelProps) {
  const searchParams = useSearchParams();
  const urlPrefill = searchParams.get("prefill");
  const urlContext = searchParams.get("context");

  const resolvedContextLabel = contextLabel ?? urlContext ?? undefined;
  const resolvedPrefillQuestion = prefillQuestion !== undefined && prefillQuestion !== null ? prefillQuestion : urlPrefill ?? "";

  const resolvedQuickQuestions = useMemo(() => {
    if (quickQuestions && quickQuestions.length > 0) return quickQuestions;

    return defaultQuickQuestions;
  }, [quickQuestions]);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "ai",
      text: `Hey Captain! I've got context loaded${
        resolvedContextLabel ? ` for ${resolvedContextLabel}` : ""
      }. Ask me anything about match prep, tactical decisions, and execution plans. Type your own question or tap a suggestion below.`,
    },
  ]);

  const [input, setInput] = useState(resolvedPrefillQuestion);
  const [nextId, setNextId] = useState(1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const groupedMatchOptions = useMemo(() => {
    const options = matchOptions ?? [];
    return {
      live: options.filter((option) => option.status === "live"),
      upcoming: options.filter((option) => option.status === "upcoming"),
    };
  }, [matchOptions]);

  useEffect(() => {
    const hasPrefill =
      (prefillQuestion !== undefined && prefillQuestion !== null) || (urlPrefill !== undefined && urlPrefill !== null);

    if (!hasPrefill) return;

    setInput(resolvedPrefillQuestion);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [prefillQuestion, urlPrefill, resolvedPrefillQuestion]);

  useEffect(() => {
    setMessages((prev) => {
      const first = prev[0];
      if (!first || first.role !== "ai") return prev;

      const nextFirstText = `Hey Captain! I've got context loaded${
        resolvedContextLabel ? ` for ${resolvedContextLabel}` : ""
      }. Ask me anything about match prep, tactical decisions, and execution plans. Type your own question or tap a suggestion below.`;

      if (first.text === nextFirstText) return prev;
      return [{ ...first, text: nextFirstText }, ...prev.slice(1)];
    });
  }, [resolvedContextLabel]);

  function addMessage(userText: string) {
    const aiResponse =
      aiResponses[userText] ||
      "Great question! Based on your recent form and the opposition data, that's a strategic area to focus on. Keep building consistency in your next matches.";

    const userMsg: Message = { id: nextId, role: "user", text: userText };
    const aiMsg: Message = { id: nextId + 1, role: "ai", text: aiResponse };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setNextId((prev) => prev + 2);
    setInput("");
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    addMessage(input.trim());
  }

  function handleQuickQuestion(question: string) {
    setInput(question);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <div>
      <div className="flex flex-col h-[78vh] min-h-[540px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
        {matchOptions && matchOptions.length > 0 && (
          <div className="p-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/30 space-y-1.5">
            <label
              htmlFor="ask-ai-match-select"
              className="text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              Select the match
            </label>
            <select
              id="ask-ai-match-select"
              value={selectedMatchId ?? ""}
              onChange={(e) => onSelectMatch?.(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {groupedMatchOptions.live.length > 0 && (
                <optgroup label="Live">
                  {groupedMatchOptions.live.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </optgroup>
              )}
              {groupedMatchOptions.upcoming.length > 0 && (
                <optgroup label="Upcoming">
                  {groupedMatchOptions.upcoming.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[88%] px-3.5 py-2.5 rounded-lg text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-emerald-600 text-white rounded-br-none"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Questions (above input) */}
        <div className="px-2.5 pt-1 pb-2">
          <div className="flex flex-wrap gap-1.5">
            {resolvedQuickQuestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => handleQuickQuestion(question)}
                className="text-left px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-[10px] leading-tight hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        {/* Input + Send (bottom) */}
        <form onSubmit={handleSend} className="p-3 flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-400"
            placeholder="Ask about strategy, phases, risks, or role clarity..."
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
