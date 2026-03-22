"use client";

interface MatchStats {
  id: string;
  date: string;
  opposition: string;
  runs: number;
  strikeRate: number;
  dismissal: string;
  ballsFaced: number;
}

interface PerformanceSummaryProps {
  last5Matches: MatchStats[];
}

export function PerformanceSummary({ last5Matches }: PerformanceSummaryProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
  };

  const avgRuns =
    last5Matches.length > 0
      ? Math.round((last5Matches.reduce((sum, m) => sum + m.runs, 0) / last5Matches.length) * 10) / 10
      : 0;

  const avgStrikeRate =
    last5Matches.length > 0
      ? Math.round((last5Matches.reduce((sum, m) => sum + m.strikeRate, 0) / last5Matches.length) * 10) / 10
      : 0;

  const notOuts = last5Matches.filter((m) => m.dismissal === "Not Out").length;

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-50 tracking-tight mb-5">
          Personal Performance
        </h3>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4 p-5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-2">
            Avg Runs
          </p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{avgRuns}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-2">
            Avg SR
          </p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{avgStrikeRate}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-2">
            Not Outs
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{notOuts}</p>
        </div>
      </div>

      {/* Last 5 matches table */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700">
                <th className="px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wide">
                  Date
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wide">
                  Opposition
                </th>
                <th className="px-4 py-3 text-center font-semibold text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wide">
                  Runs
                </th>
                <th className="px-4 py-3 text-center font-semibold text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wide">
                  SR
                </th>
                <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wide">
                  How Out
                </th>
              </tr>
            </thead>
            <tbody>
              {last5Matches.map((match, idx) => (
                <tr
                  key={match.id}
                  className={`border-b border-slate-200 dark:border-slate-700 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/20 ${
                    idx === 0 ? "bg-emerald-50/40 dark:bg-emerald-950/10" : ""
                  }`}
                >
                  <td className="px-4 py-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {formatDate(match.date)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 truncate">
                    {match.opposition}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {match.runs}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {match.strikeRate}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`inline-block px-2.5 py-1 rounded text-xs font-semibold whitespace-nowrap ${
                        match.dismissal === "Not Out"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                          : match.dismissal === "Caught"
                            ? "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200"
                            : "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {match.dismissal}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
