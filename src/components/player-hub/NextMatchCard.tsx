"use client";

import type { Match } from "@/lib/types/match";

interface NextMatchCardProps {
  match: Match;
  isHome: boolean;
}

export function NextMatchCard({ match, isHome }: NextMatchCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timeStr?: string) => timeStr || "TBA";

  const homeTeam = match.homeTeam;
  const awayTeam = match.awayTeam;

  return (
    <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="p-8">
        {/* Match status badge */}
        <div className="flex items-center gap-2 mb-6">
          <span className="inline-block w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Next Match
          </span>
        </div>

        {/* Match header */}
        <div className="mb-6">
          <div className="text-xs text-slate-600 dark:text-slate-400 uppercase tracking-wide font-semibold mb-2">
            T20 Cricket
          </div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-50">
            {isHome ? homeTeam : awayTeam} vs {isHome ? awayTeam : homeTeam}
          </h2>
        </div>

        {/* Teams display */}
        <div className="grid grid-cols-3 gap-4 mb-8 items-center">
          {/* Home team */}
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 flex items-center justify-center mx-auto mb-3 shadow-sm">
              <span className="text-2xl font-bold text-slate-400 dark:text-slate-300">
                {homeTeam.charAt(0)}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {homeTeam.replace(" 1st XI", "")}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isHome ? "Your team" : "Away"}
            </p>
          </div>

          {/* VS */}
          <div className="flex flex-col items-center justify-center">
            <div className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">
              vs
            </div>
            <div className="w-1 h-12 bg-gradient-to-b from-slate-300 to-slate-200 dark:from-slate-600 dark:to-slate-700 rounded-full" />
          </div>

          {/* Away team */}
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 flex items-center justify-center mx-auto mb-3 shadow-sm">
              <span className="text-2xl font-bold text-slate-400 dark:text-slate-300">
                {awayTeam.charAt(0)}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {awayTeam.replace(" 1st XI", "")}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {!isHome ? "Your team" : "Away"}
            </p>
          </div>
        </div>

        {/* Match details */}
        <div className="grid grid-cols-3 gap-6 pt-6 border-t border-emerald-200 dark:border-emerald-800">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
              Date
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {formatDate(match.date)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
              Time
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {formatTime(match.time)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
              Venue
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {match.venue || "TBA"}
            </p>
          </div>
        </div>

        {/* Days remaining */}
        <div className="mt-6 pt-6 border-t border-emerald-200 dark:border-emerald-800">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {(() => {
              const daysUntil = Math.ceil(
                (new Date(match.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              );
              if (daysUntil === 0) return "Match is today";
              if (daysUntil === 1) return "Match is tomorrow";
              return `${daysUntil} days until match`;
            })()}
          </p>
        </div>
      </div>
    </div>
  );
}
