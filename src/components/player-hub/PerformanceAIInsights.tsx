"use client";

interface PerformanceAIInsightsProps {
  insight: string;
}

export function PerformanceAIInsights({ insight }: PerformanceAIInsightsProps) {
  return (
    <div className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20 p-6 space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase text-indigo-700 dark:text-indigo-300 tracking-wide mb-2">
          AI Analysis
        </p>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Your Form</h3>
      </div>

      <div className="prose prose-sm dark:prose-invert max-w-none">
        <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {insight.split("\n\n").map((paragraph, idx) => {
            // Check if paragraph is a numbered list item or has bold text
            if (paragraph.match(/^\d+\./)) {
              return (
                <div key={idx} className="space-y-1">
                  {paragraph.split("\n").map((line, lineIdx) => (
                    <p
                      key={lineIdx}
                      className={
                        line.includes("**")
                          ? "font-semibold text-slate-900 dark:text-slate-100"
                          : ""
                      }
                    >
                      {line.replace(/\*\*/g, "")}
                    </p>
                  ))}
                </div>
              );
            }

            // Regular paragraph with bold formatting
            return (
              <p key={idx}>
                {paragraph.split("**").map((part, i) =>
                  i % 2 === 0 ? (
                    part
                  ) : (
                    <strong key={i} className="font-semibold text-slate-900 dark:text-slate-100">
                      {part}
                    </strong>
                  )
                )}
              </p>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-indigo-200 dark:border-indigo-800">
        <p className="text-xs text-indigo-700 dark:text-indigo-300 italic">
          💡 This insight is generated from your last 5 matches. Ask AI questions below for more detailed analysis.
        </p>
      </div>
    </div>
  );
}
