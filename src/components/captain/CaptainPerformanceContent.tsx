"use client";

import { useMemo, useState } from "react";
import { mockCaptainStats } from "@/lib/mock/captainStats";
import { useAuth } from "@/contexts/AuthContext";
import { getPlayerById } from "@/lib/mockDataClient";
import { getAvatarDataUri } from "@/lib/avatar";

/* ────────────────────────────────────────────
   SVG Icon Components (no emojis)
   ──────────────────────────────────────────── */

function ShieldIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 2 20 6v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9 12l2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChartBarIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M3 20h18M5 20V10h3v10M10.5 20V4h3v16M16 20v-8h3v8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TargetIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}

function BoltIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M13 2 4 14h7l-1 8 10-14h-7l0-6Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function UsersIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="17" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M18 14h1a4 4 0 0 1 4 4v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CrosshairIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TrophyIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 7H4a1 1 0 0 0-1 1v1a4 4 0 0 0 4 4M17 7h3a1 1 0 0 1 1 1v1a4 4 0 0 1-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SparklesIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/* ────────────────────────────────────────────
   AI Insight Strip — subtle contextual annotation
   ──────────────────────────────────────────── */

function AiInsightStrip({
  text,
  onAskMore,
}: {
  text: string;
  onAskMore: () => void;
}) {
  return (
    <div className="mt-4 pt-3.5 border-t border-indigo-100 dark:border-indigo-900/40">
      <div className="flex items-start gap-3 px-3.5 py-3 rounded-lg bg-gradient-to-r from-indigo-50/80 via-indigo-50/50 to-transparent dark:from-indigo-950/30 dark:via-indigo-950/15 dark:to-transparent">
        <div className="flex-shrink-0 mt-0.5">
          <div className="h-5 w-5 rounded-md bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
            <SparklesIcon className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
          </div>
        </div>
        <p className="flex-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300 min-w-0">
          {text}
        </p>
        <button
          type="button"
          onClick={onAskMore}
          className="flex-shrink-0 group inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors whitespace-nowrap mt-0.5 min-h-[44px] min-w-[44px] justify-center"
        >
          <SparklesIcon className="h-3 w-3" />
          <span>Ask AI more</span>
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 3l5 5-5 5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Rating Bar (reused from PlayerFifaCard pattern)
   ──────────────────────────────────────────── */

function RatingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 min-w-[120px] whitespace-nowrap tracking-wide">
        {label}
      </span>
      <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-500"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-sm font-bold text-slate-800 dark:text-slate-200 w-8 text-right tabular-nums">
        {value}
      </span>
    </div>
  );
}

/* ────────────────────────────────────────────
   Section 1 — Option A: Captain Command Card (FIFA-style)
   ──────────────────────────────────────────── */

function CaptainCommandCard() {
  const { user } = useAuth();
  const player = user ? getPlayerById(user.playerId) : null;
  if (!player) return null;

  const avatarSrc = player.avatarUrl ?? getAvatarDataUri(player.name);
  const { leadershipRatings } = mockCaptainStats;

  return (
    <div className="w-full max-w-xs mx-auto rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-gradient-to-b from-emerald-50 to-white dark:from-slate-800 dark:to-slate-900 shadow-lg overflow-hidden">
      <div className="relative bg-emerald-600 dark:bg-emerald-700 px-4 pt-4 pb-10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-emerald-50">
            <ShieldIcon className="h-4 w-4 opacity-95" />
            <p className="text-xs font-semibold uppercase tracking-wider">Captain</p>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 text-emerald-50 border border-white/20">
            {player.team}
          </span>
        </div>
        <div className="absolute left-1/2 -bottom-8 -translate-x-1/2">
          <div className="h-16 w-16 rounded-2xl bg-white/20 border border-white/30 shadow-md overflow-hidden">
            <img
              src={avatarSrc}
              alt={`${player.name} profile photo`}
              className="h-full w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div className="p-5 pt-10 space-y-4">
        <div className="text-center">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{player.name}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {player.club} &middot; {player.division}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{mockCaptainStats.wins}</p>
            <p className="text-[10px] text-slate-500 uppercase">Won</p>
          </div>
          <div>
            <p className="text-lg font-bold text-rose-600 dark:text-rose-400">{mockCaptainStats.losses}</p>
            <p className="text-[10px] text-slate-500 uppercase">Lost</p>
          </div>
          <div>
            <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{mockCaptainStats.draws}</p>
            <p className="text-[10px] text-slate-500 uppercase">Drawn</p>
          </div>
        </div>

        <div className="space-y-2.5">
          <RatingBar label="Tactical Edge" value={leadershipRatings.tacticalEdge} />
          <RatingBar label="Decision Making" value={leadershipRatings.decisionMaking} />
          <RatingBar label="Squad Command" value={leadershipRatings.squadCommand} />
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Leadership ratings derived from win rate, toss decisions, squad management, and team performance metrics.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Section 1 — Option B: Compact Hero Block
   ──────────────────────────────────────────── */

function CaptainHeroBlock() {
  const { user } = useAuth();
  const player = user ? getPlayerById(user.playerId) : null;
  if (!player) return null;

  const avatarSrc = player.avatarUrl ?? getAvatarDataUri(player.name);
  const winDeg = (mockCaptainStats.wins / mockCaptainStats.matchesCaptained) * 360;
  const lossDeg = (mockCaptainStats.losses / mockCaptainStats.matchesCaptained) * 360;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 sm:p-6 shadow-sm">
      <div className="flex items-center gap-5 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="h-14 w-14 rounded-xl bg-white/20 border-2 border-emerald-400 dark:border-emerald-600 shadow-md overflow-hidden flex-shrink-0">
            <img src={avatarSrc} alt={`${player.name}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 truncate">{player.name}</h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldIcon className="h-3.5 w-3.5" />
                Captain
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{player.team}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/30 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                W{mockCaptainStats.wins}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-900/30 text-xs font-bold text-rose-700 dark:text-rose-300">
                L{mockCaptainStats.losses}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/30 text-xs font-bold text-amber-700 dark:text-amber-300">
                D{mockCaptainStats.draws}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                from {mockCaptainStats.matchesCaptained} matches
              </span>
            </div>
          </div>
        </div>

        <div className="flex-shrink-0 flex flex-col items-center gap-1.5">
          <div
            className="relative h-20 w-20 rounded-full flex items-center justify-center"
            style={{
              background: `conic-gradient(
                #10b981 0deg ${winDeg}deg,
                #f43f5e ${winDeg}deg ${winDeg + lossDeg}deg,
                #f59e0b ${winDeg + lossDeg}deg 360deg
              )`,
            }}
          >
            <div className="absolute inset-1.5 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center">
              <span className="text-xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{mockCaptainStats.winRate}%</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">Win Rate</p>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Section 2 — Stats Hero (Win Rate Ring + Grouped KPIs)
   ──────────────────────────────────────────── */

function CaptainStatsHero({ footer }: { footer?: React.ReactNode }) {
  const stats = mockCaptainStats;
  const battingDiff = stats.teamBattingAvgUnderCaptain - stats.teamBattingAvgOverall;
  const economyDiff = stats.teamEconomyOverall - stats.teamEconomyUnderCaptain;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Results cluster */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <TrophyIcon className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Results</p>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{stats.matchesCaptained}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Matches captained</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/30 text-xs font-bold text-emerald-700 dark:text-emerald-300">W{stats.wins}</span>
              <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-900/30 text-xs font-bold text-rose-700 dark:text-rose-300">L{stats.losses}</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/30 text-xs font-bold text-amber-700 dark:text-amber-300">D{stats.draws}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Closest win: {stats.closestWinMargin} runs</p>
            </div>
          </div>
        </div>

        {/* Tactical cluster */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <TargetIcon className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Tactical</p>
          </div>
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{stats.tossWinRate}%</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Toss win rate</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-50 tabular-nums">{stats.xiFilledOnTime}/{stats.xiFilledTotal}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">XI on time</p>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-400">Bat first avg</span>
                <span className="font-bold text-slate-900 dark:text-slate-50 tabular-nums">{stats.avgScoreBattingFirst}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-slate-600 dark:text-slate-400">Chasing avg</span>
                <span className="font-bold text-slate-900 dark:text-slate-50 tabular-nums">{stats.avgScoreChasing}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Team Impact cluster */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <ChartBarIcon className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Team Impact</p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Batting Avg</p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-50 tabular-nums">{stats.teamBattingAvgUnderCaptain.toFixed(1)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">vs {stats.teamBattingAvgOverall.toFixed(1)} overall</p>
              </div>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${battingDiff > 0 ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>
                {battingDiff > 0 ? "+" : ""}{battingDiff.toFixed(1)}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Economy</p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-50 tabular-nums">{stats.teamEconomyUnderCaptain.toFixed(1)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">vs {stats.teamEconomyOverall.toFixed(1)} overall</p>
              </div>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${economyDiff > 0 ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>
                {economyDiff > 0 ? "-" : "+"}{Math.abs(economyDiff).toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>
      {footer}
    </div>
  );
}

/* ────────────────────────────────────────────
   Section 4b — Captaincy Form Timeline
   ──────────────────────────────────────────── */

function CaptainFormTimeline({ footer }: { footer?: React.ReactNode }) {
  const [showAll, setShowAll] = useState(false);
  const results = mockCaptainStats.extendedResults;
  const displayed = showAll ? results : results.slice(-5);

  const { resultSummary, coachNote } = useMemo(() => {
    const last5 = results.slice(-5);
    const wins = last5.filter((r) => r.result === "W").length;
    const losses = last5.filter((r) => r.result === "L").length;

    if (wins >= 3) {
      return {
        resultSummary: "Strong form",
        coachNote: "Your team has momentum. Build on current tactics and maintain squad confidence.",
      };
    }
    if (losses >= 3) {
      return {
        resultSummary: "Challenging phase",
        coachNote: "Multiple losses indicate tactical adjustments needed. Review your XI and field placements.",
      };
    }
    return {
      resultSummary: "Mixed results",
      coachNote: "Your team's outcomes are mixed. Focus on consistency in key phases of the match.",
    };
  }, [results]);

  const resultColors: Record<string, string> = {
    W: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    L: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 border-rose-200 dark:border-rose-800",
    D: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/30 p-5 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 mb-1">
            <BoltIcon className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Captaincy Form</p>
          </div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            {showAll ? `All ${results.length} matches` : "Last 5 matches"}
          </h4>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800">
          {resultSummary}
        </span>
      </div>

      <div className="grid grid-cols-5 sm:flex gap-2">
        {displayed.map((match, idx) => (
          <div
            key={`${match.date}-${idx}`}
            className={`flex-1 min-w-0 rounded-lg border font-semibold text-sm flex flex-col items-center justify-center p-2 transition-transform hover:scale-105 ${resultColors[match.result]}`}
            title={`${match.opponent} • ${formatDate(match.date)}${match.margin ? ` • ${match.margin}` : ""}`}
          >
            <span className="text-sm font-bold">{match.result}</span>
            <span className="text-[9px] mt-0.5 opacity-75 truncate w-full text-center">{match.opponent.replace(" CC", "")}</span>
            <span className="text-[9px] opacity-60 tabular-nums">{formatDate(match.date)}</span>
          </div>
        ))}
      </div>

      {results.length > 5 && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors"
        >
          {showAll ? "Show last 5 only" : `Show all ${results.length} matches`}
        </button>
      )}

      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{coachNote}</p>
      {footer}
    </div>
  );
}

/* ────────────────────────────────────────────
   Section 4a — Decision Impact
   ──────────────────────────────────────────── */

function CaptainDecisionImpact({ footer }: { footer?: React.ReactNode }) {
  const stats = mockCaptainStats;
  const batFirstWinPct = stats.tossBatFirstTotal > 0 ? Math.round((stats.tossBatFirstWins / stats.tossBatFirstTotal) * 100) : 0;
  const bowlFirstWinPct = stats.tossBowlFirstTotal > 0 ? Math.round((stats.tossBowlFirstWins / stats.tossBowlFirstTotal) * 100) : 0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 space-y-4">
      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
        <CrosshairIcon className="h-4 w-4" />
        <p className="text-xs font-semibold uppercase tracking-wide">Decision Impact</p>
      </div>

      <p className="text-sm text-slate-700 dark:text-slate-300">
        How your toss decisions translate into results.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 p-4 space-y-3">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Chose to Bat First</p>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{batFirstWinPct}%</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">win rate</p>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${batFirstWinPct}%` }} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.tossBatFirstWins}W from {stats.tossBatFirstTotal} matches &middot; Avg score {stats.avgScoreBattingFirst}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 p-4 space-y-3">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Chose to Bowl First</p>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{bowlFirstWinPct}%</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">win rate</p>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${bowlFirstWinPct}%` }} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.tossBowlFirstWins}W from {stats.tossBowlFirstTotal} matches &middot; Avg chase {stats.avgScoreChasing}
          </p>
        </div>
      </div>
      {footer}
    </div>
  );
}

/* ────────────────────────────────────────────
   Section 4c — Squad Utilization
   ──────────────────────────────────────────── */

function CaptainSquadUtilization({ footer }: { footer?: React.ReactNode }) {
  const stats = mockCaptainStats;
  const rotationIndex = stats.totalSquadSize > 0 ? Math.round((stats.uniquePlayersUsed / stats.totalSquadSize) * 100) : 0;

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")).toUpperCase();
  };

  const roleBadgeClasses = (role: string) => {
    if (role === "Bowler") return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
    if (role === "Batter") return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200";
    if (role === "Wicket Keeper") return "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200";
    return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200";
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 space-y-4">
      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
        <UsersIcon className="h-4 w-4" />
        <p className="text-xs font-semibold uppercase tracking-wide">Squad Utilization</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{stats.uniquePlayersUsed}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Players used</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{stats.totalSquadSize}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Squad size</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{rotationIndex}%</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Rotation</p>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Most Selected Players</p>
        {stats.mostPickedPlayers.map((p) => (
          <div key={p.name} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
            <div className="h-8 w-8 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
              {getInitials(p.name)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${roleBadgeClasses(p.role)}`}>
                  {p.role === "All-rounder" ? "AR" : p.role === "Wicket Keeper" ? "WK" : p.role}
                </span>
              </div>
            </div>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums flex-shrink-0">
              {p.matchesPlayed}/{stats.matchesCaptained}
            </p>
          </div>
        ))}
      </div>
      {footer}
    </div>
  );
}

/* ────────────────────────────────────────────
   Section 4d — Head-to-Head
   ──────────────────────────────────────────── */

function CaptainHeadToHead({ footer }: { footer?: React.ReactNode }) {
  const records = mockCaptainStats.headToHead;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 space-y-4">
      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
        <CrosshairIcon className="h-4 w-4" />
        <p className="text-xs font-semibold uppercase tracking-wide">Head-to-Head Record</p>
      </div>

      <div className="space-y-2.5">
        {records.map((record) => {
          const total = record.wins + record.losses + record.draws;
          const winPct = total > 0 ? Math.round((record.wins / total) * 100) : 0;
          return (
            <div key={record.opponent} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">{record.opponent}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">W{record.wins}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">L{record.losses}</span>
                  {record.draws > 0 && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">D{record.draws}</span>
                  )}
                </div>
              </div>
              <div className="flex-shrink-0 text-right">
                <p className={`text-lg font-bold tabular-nums ${winPct >= 50 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {winPct}%
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">win rate</p>
              </div>
            </div>
          );
        })}
      </div>
      {footer}
    </div>
  );
}

/* ────────────────────────────────────────────
   Section 3 — Enhanced AI Insights + ChatPanel
   ──────────────────────────────────────────── */

function CaptainAiInsights({
  onAskAi,
  onPrefillAi,
}: {
  onAskAi: () => void;
  onPrefillAi: (question: string) => void;
}) {
  const insights = [
    {
      title: "Strongest Pattern",
      description: mockCaptainStats.aiInsights.strongestTactics,
      icon: <BoltIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />,
    },
    {
      title: "Decision to Improve",
      description: mockCaptainStats.aiInsights.decisionImprovement,
      icon: <TargetIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />,
    },
    {
      title: "This Week's Focus",
      description: mockCaptainStats.aiInsights.nextMatch,
      icon: <ShieldIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />,
    },
  ];

  const quickQuestions = [
    "What's my best bowling rotation?",
    "How should I set the field against the next opponent?",
    "Rate my team selections this season",
    "What's my strongest batting order?",
  ];

  return (
    <div className="p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20 border border-indigo-200 dark:border-indigo-800 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">Your captaincy, analysed</p>
        <button
          type="button"
          onClick={onAskAi}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition-colors whitespace-nowrap min-h-[44px]"
        >
          <SparklesIcon className="h-3.5 w-3.5" />
          Ask AI
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {insights.map((insight, idx) => (
          <div
            key={idx}
            className="p-5 rounded-lg border border-indigo-200/70 dark:border-indigo-800/60 bg-white/70 dark:bg-slate-900/30 space-y-3"
          >
            <div className="flex items-center gap-2.5">
              {insight.icon}
              <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-200 uppercase tracking-wide">
                {insight.title}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-slate-900 dark:text-slate-100">
              {insight.description}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5">
        {quickQuestions.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onPrefillAi(q)}
            className="px-3 py-2 rounded-full text-xs font-semibold bg-white/70 dark:bg-slate-900/50 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 hover:bg-white dark:hover:bg-slate-900 transition-colors min-h-[44px]"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   AI Summary Bar — promoted insight near hero
   ──────────────────────────────────────────── */

function AiSummaryBar({ onAsk }: { onAsk: (prefill?: string) => void }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50 via-indigo-50/70 to-white dark:from-indigo-950/40 dark:via-indigo-950/20 dark:to-transparent p-5">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100/60 via-transparent to-transparent dark:from-indigo-900/30 pointer-events-none" />
      <div className="relative space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 h-9 w-9 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 border border-indigo-200/70 dark:border-indigo-800/50 flex items-center justify-center mt-0.5">
            <SparklesIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">AI Insight</p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3">
              {mockCaptainStats.aiInsights.strongestTactics}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onAsk("What are my strongest tactical patterns and how can I build on them?")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-all duration-200 shadow-sm shadow-indigo-600/20 hover:shadow-md hover:shadow-indigo-600/30 min-h-[40px]"
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            Ask AI
          </button>
          <button
            type="button"
            onClick={() => onAsk("Based on my captaincy trends, how should I prepare for the next match?")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-indigo-200 dark:border-indigo-700 bg-white/70 dark:bg-slate-900/40 text-indigo-800 dark:text-indigo-200 text-xs font-semibold hover:bg-white dark:hover:bg-slate-900/70 transition-colors min-h-[40px]"
          >
            Prepare for next match
          </button>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Main export — CaptainPerformanceContent
   ──────────────────────────────────────────── */

export function CaptainPerformanceContent({ onOpenAi }: { onOpenAi: (prefill?: string) => void }) {
  return (
    <section className="space-y-8">
      {/* Section 1: Captain Identity */}
      <div className="space-y-5">
        <CaptainHeroBlock />
        <AiSummaryBar onAsk={onOpenAi} />
        <CaptainStatsHero
          footer={
            <AiInsightStrip
              text={mockCaptainStats.sectionInsights.statsHero}
              onAskMore={() => onOpenAi("What patterns explain my win rate vs the division average?")}
            />
          }
        />
      </div>

      {/* Section 4b: Captaincy Form Timeline */}
      <CaptainFormTimeline
        footer={
          <AiInsightStrip
            text={mockCaptainStats.sectionInsights.formTimeline}
            onAskMore={() => onOpenAi("Based on my recent form, what should I change or keep?")}
          />
        }
      />

      {/* Section 4a: Decision Impact */}
      <CaptainDecisionImpact
        footer={
          <AiInsightStrip
            text={mockCaptainStats.sectionInsights.decisionImpact}
            onAskMore={() => onOpenAi("Should I bat or bowl first in the next match and why?")}
          />
        }
      />

      {/* Section 4c & 4d: Squad + Head-to-Head side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CaptainSquadUtilization
          footer={
            <AiInsightStrip
              text={mockCaptainStats.sectionInsights.squadUtilization}
              onAskMore={() => onOpenAi("Which players should I rotate and who needs more game time?")}
            />
          }
        />
        <CaptainHeadToHead
          footer={
            <AiInsightStrip
              text={mockCaptainStats.sectionInsights.headToHead}
              onAskMore={() => onOpenAi("How should I prepare for the opponent I struggle most against?")}
            />
          }
        />
      </div>

      {/* Section 3: Enhanced AI Insights */}
      <CaptainAiInsights onAskAi={() => onOpenAi()} onPrefillAi={onOpenAi} />

      <div className="pb-6" />

    </section>
  );
}
