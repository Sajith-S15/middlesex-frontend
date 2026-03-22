"use client";

interface TeamAnalytics {
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  avgScore: number;
  bowlingEconomy: number;
  topBatter: { name: string; runs: number };
  topBowler: { name: string; wickets: number };
  winRate: number;
}

interface TeamInsightsProps {
  analytics: TeamAnalytics;
}

export function TeamInsights({ analytics }: TeamInsightsProps) {
  const statCards = [
    {
      label: "Matches Played",
      value: analytics.matchesPlayed,
      icon: "📊",
      color: "text-slate-600 dark:text-slate-400",
    },
    {
      label: "Wins",
      value: analytics.wins,
      icon: "✓",
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-50 dark:bg-emerald-950/20",
    },
    {
      label: "Losses",
      value: analytics.losses,
      icon: "✕",
      color: "text-rose-600 dark:text-rose-400",
      bgColor: "bg-rose-50 dark:bg-rose-950/20",
    },
    {
      label: "Win Rate",
      value: `${analytics.winRate}%`,
      icon: "🎯",
      color: "text-indigo-600 dark:text-indigo-400",
      bgColor: "bg-indigo-50 dark:bg-indigo-950/20",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-50 tracking-tight mb-5">
          Team Analytics
        </h3>
      </div>

      {/* Stats cards grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className={`p-5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 ${stat.bgColor || ""}`}
          >
            <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-3">
              {stat.label}
            </p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Key performers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Top batter */}
        <div className="p-6 rounded-lg border border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
          <p className="text-xs font-semibold uppercase text-blue-700 dark:text-blue-300 tracking-wide mb-2">
            Top Batter
          </p>
          <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
            {analytics.topBatter.name}
          </h4>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {analytics.topBatter.runs}
            </span>
            <span className="text-sm text-slate-600 dark:text-slate-400">runs this season</span>
          </div>
        </div>

        {/* Top bowler */}
        <div className="p-6 rounded-lg border border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
          <p className="text-xs font-semibold uppercase text-amber-700 dark:text-amber-300 tracking-wide mb-2">
            Top Bowler
          </p>
          <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
            {analytics.topBowler.name}
          </h4>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-amber-600 dark:text-amber-400">
              {analytics.topBowler.wickets}
            </span>
            <span className="text-sm text-slate-600 dark:text-slate-400">wickets this season</span>
          </div>
        </div>
      </div>

      {/* Team metrics */}
      <div className="p-6 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
        <h4 className="font-semibold text-slate-900 dark:text-slate-100">Key Metrics</h4>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-700 dark:text-slate-300">Average Team Score</span>
            <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
              {analytics.avgScore}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-700 dark:text-slate-300">Bowling Economy</span>
            <span className="text-lg font-bold text-amber-600 dark:text-amber-400">
              {analytics.bowlingEconomy}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-700 dark:text-slate-300">Draws</span>
            <span className="text-lg font-bold text-slate-600 dark:text-slate-400">
              {analytics.draws}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
