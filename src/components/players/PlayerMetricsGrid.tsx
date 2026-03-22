import { PlayerMetrics } from "@/lib/types";

interface Props {
  metrics: PlayerMetrics;
}

const metricItems: { key: keyof PlayerMetrics; label: string; format?: (v: number) => string }[] = [
  { key: "runs", label: "Runs" },
  { key: "wickets", label: "Wickets" },
  { key: "matches", label: "Matches" },
  { key: "average", label: "Average", format: (v) => v.toFixed(1) },
  { key: "strikeRate", label: "Strike Rate", format: (v) => v.toFixed(1) },
  { key: "economy", label: "Economy", format: (v) => v.toFixed(1) },
  { key: "boundaries", label: "Boundaries" },
  { key: "overs", label: "Overs" },
];

export function PlayerMetricsGrid({ metrics }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {metricItems.map(({ key, label, format }) => {
        const value = metrics[key];
        return (
          <div
            key={key}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 text-center shadow-sm"
          >
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {format ? format(value) : value}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wide">
              {label}
            </p>
          </div>
        );
      })}
    </div>
  );
}
