"use client";

import { useState } from "react";
import { ChatPanel } from "@/components/ai/ChatPanel";

interface TeamStrategyAIProps {
  teamName: string;
  opponentName: string;
  quickQuestions?: string[];
}

export function TeamStrategyAI({
  teamName,
  opponentName,
  quickQuestions,
}: TeamStrategyAIProps) {
  const [isOpen, setIsOpen] = useState(false);

  const defaultQuestions = quickQuestions || [
    `How should ${teamName} play against ${opponentName}?`,
    "What's our best batting strategy?",
    "Who are their key threats?",
    "What should our bowling plan be?",
  ];

  return (
    <div>
      <div className="p-6 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border border-purple-200 dark:border-purple-800 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-purple-900 dark:text-purple-200">
              Team Strategy AI
            </p>
            <p className="text-sm text-purple-900/80 dark:text-purple-200/80 leading-relaxed">
              Plan your team's approach for the upcoming match with AI assistance.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {defaultQuestions.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setIsOpen(true)}
              className="px-3 py-2 rounded-full text-xs font-semibold bg-white/70 dark:bg-slate-900/50 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200 hover:bg-white dark:hover:bg-slate-900 transition-colors"
              aria-label={`Ask: ${q}`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Close chat"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative bg-white dark:bg-slate-900 rounded-t-lg md:rounded-lg w-full md:w-[560px] md:max-h-[80vh] shadow-xl overflow-hidden"
          >
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-semibold">
                  Team Strategy AI
                </p>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 truncate">
                  {teamName} vs {opponentName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Close
              </button>
            </div>

            <div className="p-5 overflow-y-auto max-h-[calc(80vh-80px)] md:max-h-[calc(80vh-80px)]">
              <ChatPanel
                contextLabel={`${teamName} • Team Strategy`}
                quickQuestions={defaultQuestions}
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
                This is a preview using template responses. Real AI-powered analysis will replace these outputs.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
