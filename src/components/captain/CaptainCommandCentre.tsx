"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { mockTeams } from "@/lib/mock/teams";
import { mockMatches } from "@/lib/mock/matches";
import { mockPlayers } from "@/lib/mock/players";
import {
  mockValidationItems,
  type ValidationItem,
} from "@/lib/mock/validationItems";
import { buildCaptainDashboardData } from "@/lib/captainDashboard/selectors";
import { ChatPanel } from "@/components/ai/ChatPanel";
import { getPlayerById } from "@/lib/mockDataClient";
import type { Player, RoleCode } from "@/lib/types/player";
import type { Match, OppositionPlayer } from "@/lib/types/match";
import { CaptainPerformanceContent } from "@/components/captain/CaptainPerformanceContent";

type AvailabilityFilter = "All" | "IN" | "OUT" | "Unknown";
type CaptainTab = "prep" | "captaincy";

/* ─── Helpers ─────────────────────────────────────────────────────────── */

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "?";
  const b = parts.length > 1 ? parts[parts.length - 1]?.[0] : "";
  return (a + b).toUpperCase();
}

function mapRoleToCode(role: Player["primaryRole"]): RoleCode {
  if (role === "Batter") return "BAT";
  if (role === "Bowler") return "BOWL";
  if (role === "Wicket Keeper") return "WK";
  return "AR";
}

function roleBadgeClasses(code: RoleCode) {
  if (code === "BOWL") return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
  if (code === "BAT") return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200";
  if (code === "WK") return "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200";
  return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200";
}

function oppositionRoleBadgeClasses(role: string) {
  if (role === "Bowler") return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
  if (role === "Batter") return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200";
  if (role === "Wicket Keeper") return "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200";
  return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200";
}

function formatOppositionRole(role: string) {
  if (role === "Wicket Keeper") return "WK";
  if (role === "All-rounder") return "AR";
  return role;
}

function getOpponentName(match: Match, teamName: string) {
  return match.homeTeam === teamName ? match.awayTeam : match.homeTeam;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function getRecentFormSummary(recentForm: string) {
  const tokens = recentForm.toUpperCase().replace(/[^WLD]/g, " ").split(/\s+/).filter(Boolean);
  const last = tokens.slice(-5) as Array<"W" | "L" | "D">;
  const wins = last.filter((t) => t === "W").length;
  const losses = last.filter((t) => t === "L").length;
  const draws = last.filter((t) => t === "D").length;

  const breakdownInference =
    wins >= 3
      ? "They have converted most recent games into wins, so expect confidence and positive intent."
      : losses >= 3
        ? "They have dropped multiple recent games, so early pressure can increase unforced errors."
        : "Their outcomes are mixed, so this match is likely to be decided by execution in key phases.";

  return { tokens: last, wins, losses, draws, breakdownInference };
}

function getOppositionProfile(match: Match) {
  const players = match.opposition?.players ?? [];
  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
  if (players.length === 0) {
    return {
      battingStrength: 50, bowlingStrength: 50, fieldingPressure: 50, collapseRisk: 50,
      strengthInsight: "No strong edge visible from available data.",
      weaknessInsight: "Treat this opposition as balanced and adapt after the first 4-5 overs.",
    };
  }
  const runValues = players.map((p) => p.stats?.runs ?? 0);
  const wicketValues = players.map((p) => p.stats?.wickets ?? 0);
  const perfValues = players.map((p) => p.performanceScore ?? 0);
  const topRuns = [...runValues].sort((a, b) => b - a).slice(0, 3);
  const topWickets = [...wicketValues].sort((a, b) => b - a).slice(0, 3);
  const avg = (arr: number[]) => arr.length ? arr.reduce((a, v) => a + v, 0) / arr.length : 0;
  const avgTopRuns = avg(topRuns);
  const avgTopWickets = avg(topWickets);
  const avgPerf = avg(perfValues);

  const battingStrength = clamp((avgTopRuns / 280) * 100);
  const bowlingStrength = clamp((avgTopWickets / 18) * 100);
  const fieldingPressure = clamp(avgPerf);
  const collapseRisk = clamp(70 - battingStrength * 0.45 + (100 - fieldingPressure) * 0.2);

  let strengthInsight = "Balanced strengths across batting and bowling.";
  if (battingStrength >= bowlingStrength + 12) strengthInsight = "Primary strength: batting momentum. They can build pressure quickly once set.";
  else if (bowlingStrength >= battingStrength + 12) strengthInsight = "Primary strength: bowling control. They can squeeze phases and force low-percentage shots.";
  else if (fieldingPressure >= 70) strengthInsight = "Primary strength: all-round field pressure and consistency.";

  let weaknessInsight = "Weakness signal is moderate, avoid overcommitting to one plan early.";
  if (collapseRisk >= 60) weaknessInsight = "Primary weakness: early-innings instability. Aggressive new-ball pressure can trigger mistakes.";
  else if (fieldingPressure <= 50) weaknessInsight = "Primary weakness: pressure sustainability. Long disciplined phases can expose drop-offs.";

  return { battingStrength, bowlingStrength, fieldingPressure, collapseRisk, strengthInsight, weaknessInsight };
}

function getTopBatters(match: Match) {
  const roster = match.opposition?.players ?? [];
  return [...roster]
    .filter((p) => p.role === "Batter" || p.role === "Wicket Keeper" || p.role === "All-rounder")
    .sort((a, b) => (b.stats?.runs ?? 0) - (a.stats?.runs ?? 0));
}

function getTopBowlers(match: Match) {
  const roster = match.opposition?.players ?? [];
  return [...roster]
    .filter((p) => p.role === "Bowler" || p.role === "All-rounder")
    .sort((a, b) => (b.stats?.wickets ?? 0) - (a.stats?.wickets ?? 0));
}

const resultTokenClasses: Record<string, string> = {
  W: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/35 dark:text-emerald-200 dark:border-emerald-800",
  L: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/35 dark:text-rose-200 dark:border-rose-800",
  D: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-800",
};

const strengthBarConfig = [
  { key: "battingStrength", label: "Batting", cls: "bg-emerald-500 dark:bg-emerald-400" },
  { key: "bowlingStrength", label: "Bowling", cls: "bg-amber-500 dark:bg-amber-400" },
  { key: "fieldingPressure", label: "Fielding Pressure", cls: "bg-blue-500 dark:bg-blue-400" },
  { key: "collapseRisk", label: "Collapse Risk", cls: "bg-rose-500 dark:bg-rose-400" },
] as const;

const confidenceConfig: Record<string, { bg: string; text: string }> = {
  High: { bg: "bg-emerald-100 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800", text: "text-emerald-700 dark:text-emerald-300" },
  Medium: { bg: "bg-amber-100 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800", text: "text-amber-700 dark:text-amber-300" },
  Low: { bg: "bg-rose-100 dark:bg-rose-900/30 border-rose-200 dark:border-rose-800", text: "text-rose-700 dark:text-rose-300" },
};

/* ─── Main Component ──────────────────────────────────────────────────── */

export function CaptainCommandCentre() {
  const { user } = useAuth();
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("All");
  const [validationItems] = useState<ValidationItem[]>(mockValidationItems);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiPrefill, setAiPrefill] = useState<string | null>(null);
  const [aiContext, setAiContext] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<CaptainTab>("prep");
  const [expandedFixtureIds, setExpandedFixtureIds] = useState<Record<string, boolean>>({});
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && aiDrawerOpen) setAiDrawerOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [aiDrawerOpen]);

  if (!user) return null;

  const userTeam = mockTeams.find((t) => t.id === user.teamId);
  if (!userTeam) {
    return (
      <div className="w-full py-4">
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 p-6 shadow-sm">
          <p className="text-amber-800 dark:text-amber-200">Team not found.</p>
        </div>
      </div>
    );
  }

  const teamPlayers = mockPlayers.filter((p) => userTeam.playerIds.includes(p.id));
  const dashboardData = buildCaptainDashboardData({
    team: userTeam,
    teamPlayers,
    matches: mockMatches,
    validationItems,
  });

  const pendingItems = validationItems.filter((i) => i.status === "pending");

  const filteredPlayers = teamPlayers.filter((p) => {
    if (availabilityFilter === "All") return true;
    if (availabilityFilter === "IN") return p.availability === "IN";
    if (availabilityFilter === "OUT") return p.availability === "OUT";
    return p.availability !== "IN" && p.availability !== "OUT";
  });

  function openAiDrawer(prefill?: string, context?: string) {
    setAiPrefill(prefill ?? null);
    setAiContext(context);
    setAiDrawerOpen(true);
  }

  const nextFixture = dashboardData.nextFixture;
  const opponentName = dashboardData.opposition.opponentName;
  const matchDate = nextFixture
    ? new Date(nextFixture.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
    : null;

  const captainQuickQuestions = [
    "Best XI for Saturday?",
    opponentName ? `How should we approach ${opponentName}?` : "How should we approach the next opponent?",
    "What's our biggest weakness this season?",
    "Which bowling changes create breakthroughs?",
    "How should I set the field in middle overs?",
    "What patterns explain my win rate?",
    "Rate my team selections this season",
  ];

  const matchOptions = mockMatches
    .filter((m) => m.result === "TBD" && (m.homeTeam === userTeam.name || m.awayTeam === userTeam.name))
    .slice(0, 5)
    .map((m) => ({
      id: m.id,
      label: `${m.homeTeam === userTeam.name ? m.awayTeam : m.homeTeam} — ${new Date(m.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`,
      status: "upcoming" as const,
    }));

  const { roleCoverage } = dashboardData.selection;
  const roleSummary = `${roleCoverage.BAT} BAT \u00b7 ${roleCoverage.BOWL} BOWL \u00b7 ${roleCoverage.WK} WK \u00b7 ${roleCoverage.AR} AR available`;

  const recentForm = dashboardData.teamPulse.recentForm;
  const winRatePct = recentForm.length > 0
    ? Math.round((recentForm.filter((r) => r === "W").length / recentForm.length) * 100)
    : 0;

  const aiSummaryLine = `${dashboardData.availability.inCount} confirmed${
    dashboardData.selection.missingCriticalRoles.length > 0
      ? `. Focus: cover ${dashboardData.selection.missingCriticalRoles[0].toLowerCase()}`
      : dashboardData.selection.selectionConfidence === "High"
        ? ". Strong squad depth \u2014 XI selection looks comfortable"
        : ". Monitor availability before finalizing XI"
  }`;

  return (
    <div className="min-h-[calc(100vh-8rem)] space-y-6">

        {/* ── A. Tab Navigation ─────────────────────────────────────── */}
        <nav className="grid grid-cols-2 rounded-xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-800/80 overflow-hidden shadow-sm" role="tablist">
          {([
            {
              id: "prep" as const,
              label: "Match Prep",
              desc: nextFixture ? `Get ready for ${matchDate}` : "Get ready for the next game",
              icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15a2.25 2.25 0 0 1 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
                </svg>
              ),
            },
            {
              id: "captaincy" as const,
              label: "My Captaincy",
              desc: "How you're leading this season",
              icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M18.75 4.236c.982.143 1.954.317 2.916.52A6.003 6.003 0 0 1 16.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a6.003 6.003 0 0 1-3.77 1.522m0 0a6.003 6.003 0 0 1-3.77-1.522" />
                </svg>
              ),
            },
          ]).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={[
                "relative flex items-center gap-3 px-5 py-4 min-h-[60px] transition-all duration-200 text-left",
                activeTab === tab.id
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50"
                  : "bg-slate-50/80 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-700/30 hover:text-slate-700 dark:hover:text-slate-300",
              ].join(" ")}
            >
              <div className={[
                "flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors",
                activeTab === tab.id
                  ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500",
              ].join(" ")}>
                {tab.icon}
              </div>
              <div className="min-w-0">
                <p className={`text-sm leading-tight ${activeTab === tab.id ? "font-bold" : "font-semibold"}`}>{tab.label}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{tab.desc}</p>
              </div>
              {activeTab === tab.id && (
                <span className="absolute bottom-0 inset-x-0 h-[2px] bg-emerald-500 dark:bg-emerald-400" />
              )}
            </button>
          ))}
        </nav>

        {activeTab === "prep" ? (
          <>
        {/* ── B1. Match Context Hero ────────────────────────────────── */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-800/80 shadow-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/[0.04] via-transparent to-indigo-600/[0.03] dark:from-emerald-500/[0.06] dark:to-indigo-500/[0.04] pointer-events-none" />
          <div className="relative p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                    Captain
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{userTeam.division}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
                  {userTeam.name}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{userTeam.club}</p>
              </div>
              <button
                onClick={() => openAiDrawer(undefined, opponentName ? `vs ${opponentName}` : "Match prep")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-indigo-600/20 min-h-[44px]"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                Ask AI
              </button>
            </div>

            {nextFixture ? (() => {
              const heroExpanded = !!expandedFixtureIds[nextFixture.id];
              const heroHasOpposition = !!nextFixture.opposition?.players?.length;
              const heroTopBatters = getTopBatters(nextFixture).slice(0, 3);
              const heroTopBowlers = getTopBowlers(nextFixture).slice(0, 3);
              return (
                <div className="space-y-0">
                  <div className={[
                    "rounded-xl border transition-colors",
                    heroExpanded
                      ? "rounded-b-none border-emerald-300 dark:border-emerald-700 bg-slate-50/80 dark:bg-slate-900/40"
                      : "border-slate-200/70 dark:border-slate-700/50 bg-slate-50/80 dark:bg-slate-900/40",
                  ].join(" ")}>
                    <button
                      type="button"
                      onClick={() => setExpandedFixtureIds((prev) => ({ ...prev, [nextFixture.id]: !prev[nextFixture.id] }))}
                      aria-expanded={heroExpanded}
                      aria-controls={`hero-fixture-${nextFixture.id}`}
                      className="w-full text-left p-4 sm:p-5 space-y-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 rounded-xl"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                        <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Your next game</p>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <p className="text-lg font-bold text-slate-900 dark:text-slate-50">vs {opponentName}</p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">{matchDate} &middot; {nextFixture.venue}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-center px-4 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/25 border border-emerald-200 dark:border-emerald-800">
                            <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">{dashboardData.availability.inCount}</p>
                            <p className="text-[10px] font-semibold text-emerald-600/70 dark:text-emerald-400/70 uppercase">Confirmed</p>
                          </div>
                          <div className="text-center px-4 py-2 rounded-lg bg-amber-50 dark:bg-amber-900/25 border border-amber-200 dark:border-amber-800">
                            <p className="text-xl font-extrabold text-amber-600 dark:text-amber-400">{dashboardData.availability.unknownCount}</p>
                            <p className="text-[10px] font-semibold text-amber-600/70 dark:text-amber-400/70 uppercase">Awaiting</p>
                          </div>
                          <div className="text-center px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <p className="text-xl font-extrabold text-slate-700 dark:text-slate-200">{dashboardData.availability.readinessPct}%</p>
                            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Ready</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <svg className="w-4 h-4 text-indigo-500 dark:text-indigo-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" /></svg>
                        <p className="text-xs text-indigo-700 dark:text-indigo-300 leading-relaxed">{aiSummaryLine}</p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300 min-h-[36px]">
                        {heroExpanded ? "Hide details" : "Tap to see top batters, bowlers & match details"}
                        <svg
                          viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${heroExpanded ? "rotate-90" : "rotate-0"}`}
                        >
                          <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z" clipRule="evenodd" />
                        </svg>
                      </span>
                    </button>
                  </div>

                  {heroExpanded && (
                    <div
                      id={`hero-fixture-${nextFixture.id}`}
                      className="rounded-b-xl border border-t-0 border-emerald-300 dark:border-emerald-700 bg-gradient-to-br from-white via-slate-50/80 to-emerald-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/15 shadow-sm overflow-hidden"
                    >
                      <div className="p-5 space-y-5">
                        {heroHasOpposition ? (
                          <>
                            {nextFixture.opposition?.recentForm && (() => {
                              const form = getRecentFormSummary(nextFixture.opposition.recentForm);
                              const profile = getOppositionProfile(nextFixture);
                              return (
                                <div className="space-y-4">
                                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/40 space-y-3">
                                    <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">Recent Form (Last 5)</p>
                                    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-3">
                                      <div className="flex items-center justify-center gap-2">
                                        {form.tokens.map((token, i) => (
                                          <div key={`${token}-${i}`} className="inline-flex items-center gap-2">
                                            <span className={`h-8 w-8 inline-flex items-center justify-center rounded-md border text-xs font-bold ${resultTokenClasses[token] ?? ""}`}>{token}</span>
                                            {i < form.tokens.length - 1 && <span className="h-px w-2.5 bg-slate-300 dark:bg-slate-600" />}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                    <div className="rounded-lg border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/80 dark:bg-indigo-950/25 p-3 space-y-1">
                                      <p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">AI Insight</p>
                                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{form.breakdownInference}</p>
                                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">Last 5: {form.wins}W &middot; {form.losses}L &middot; {form.draws}D. Use the first 4-6 overs to test pressure tolerance.</p>
                                    </div>
                                  </div>
                                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/40 space-y-3">
                                    <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">Opposition Strength Profile</p>
                                    <div className="space-y-2.5">
                                      {strengthBarConfig.map((bar) => {
                                        const value = profile[bar.key];
                                        return (
                                          <div key={bar.key} className="flex items-center gap-3">
                                            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 w-32 flex-shrink-0">{bar.label}</span>
                                            <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                              <div className={`h-full rounded-full transition-all duration-500 ${bar.cls}`} style={{ width: `${value}%` }} />
                                            </div>
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 w-10 text-right tabular-nums">{value}%</span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                            <div className="space-y-2">
                              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">Top Performers</p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-2">
                                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Batters</p>
                                  {heroTopBatters.map((p) => (
                                    <button key={p.id} type="button" onClick={() => openAiDrawer(`What is the best plan against ${p.name}?`, `vs ${opponentName}`)} className="group w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-900/50 active:bg-slate-100 dark:active:bg-slate-800 transition-colors">
                                      <div className="flex items-start gap-3 min-w-0">
                                        <div className="h-9 w-9 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold flex-shrink-0">{getInitials(p.name)}</div>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center gap-2">
                                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap ${oppositionRoleBadgeClasses(p.role)}`}>{formatOppositionRole(p.role)}</span>
                                          </div>
                                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{typeof p.stats?.runs === "number" ? `${p.stats.runs} runs` : "\u2014"} &middot; {typeof p.stats?.average === "number" ? `Avg ${p.stats.average}` : "Avg \u2014"}</p>
                                        </div>
                                        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-slate-400 group-hover:text-slate-500"><path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z" clipRule="evenodd" /></svg>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                                <div className="space-y-2">
                                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bowlers</p>
                                  {heroTopBowlers.map((p) => (
                                    <button key={p.id} type="button" onClick={() => openAiDrawer(`What is the best plan against ${p.name}?`, `vs ${opponentName}`)} className="group w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-900/50 active:bg-slate-100 dark:active:bg-slate-800 transition-colors">
                                      <div className="flex items-start gap-3 min-w-0">
                                        <div className="h-9 w-9 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold flex-shrink-0">{getInitials(p.name)}</div>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center gap-2">
                                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap ${oppositionRoleBadgeClasses(p.role)}`}>{formatOppositionRole(p.role)}</span>
                                          </div>
                                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{typeof p.stats?.wickets === "number" ? `${p.stats.wickets} wkts` : "\u2014"} &middot; {typeof p.stats?.economy === "number" ? `Econ ${p.stats.economy}` : "Econ \u2014"}</p>
                                        </div>
                                        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-slate-400 group-hover:text-slate-500"><path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z" clipRule="evenodd" /></svg>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                            {(() => {
                              const profile = getOppositionProfile(nextFixture);
                              return (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div className="rounded-xl bg-emerald-50/60 dark:bg-emerald-900/15 border border-emerald-200/60 dark:border-emerald-800/40 p-4">
                                    <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">Their Strength</p>
                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{profile.strengthInsight}</p>
                                  </div>
                                  <div className="rounded-xl bg-rose-50/60 dark:bg-rose-900/15 border border-rose-200/60 dark:border-rose-800/40 p-4">
                                    <p className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider mb-1">Our Opportunity</p>
                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{profile.weaknessInsight}</p>
                                  </div>
                                </div>
                              );
                            })()}
                          </>
                        ) : (
                          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200/70 dark:border-slate-700/50 p-6 text-center">
                            <p className="text-sm text-slate-500 dark:text-slate-400">No opposition scouting data available yet.</p>
                          </div>
                        )}
                        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/25 dark:via-violet-950/20 dark:to-purple-950/25 border border-indigo-200 dark:border-indigo-800 space-y-3">
                          <div className="flex items-center justify-between gap-4">
                            <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">Get AI intel on them</p>
                            <button type="button" onClick={() => openAiDrawer(undefined, `vs ${opponentName}`)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition-colors whitespace-nowrap min-h-[44px]">
                              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" aria-hidden="true"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                              Ask AI
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {[
                              { label: "Batting plan", q: `What batting approach should we take against ${opponentName}?` },
                              { label: "Key bowler to watch", q: `Who is ${opponentName}'s most dangerous bowler and how do we handle them?` },
                              { label: "Tactical edge", q: `What tactical adjustments give us an edge against ${opponentName}?` },
                            ].map((tile) => (
                              <button key={tile.label} type="button" onClick={() => openAiDrawer(tile.q, `vs ${opponentName}`)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-white/70 dark:bg-slate-900/50 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 hover:bg-white dark:hover:bg-slate-900 transition-colors">
                                {tile.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })() : (
              <div className="rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200/70 dark:border-slate-700/50 p-5 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">No upcoming fixtures scheduled.</p>
              </div>
            )}
          </div>
        </section>

        {/* ── B2. Upcoming Fixtures ─────────────────────────────────── */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">Coming up</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Tap a fixture to see their key players and form.</p>
          </div>
          {dashboardData.upcomingFixtures.slice(1).length === 0 ? (
            <div className="rounded-xl border border-slate-200/70 dark:border-slate-700/50 bg-white dark:bg-slate-800/80 p-6 text-center">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No further fixtures scheduled</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Check back once the next fixtures are confirmed.</p>
            </div>
          ) : null}
          <div className="space-y-3">
            {dashboardData.upcomingFixtures.slice(1, 4).map((match) => {
              const opponent = getOpponentName(match, userTeam.name);
              const isExpanded = !!expandedFixtureIds[match.id];
              const hasOpposition = !!match.opposition?.players?.length;
              const topBatters = getTopBatters(match).slice(0, 3);
              const topBowlers = getTopBowlers(match).slice(0, 3);

              return (
                <div key={match.id} className="space-y-0">
                  <div className={[
                    "border transition-colors bg-white dark:bg-slate-900",
                    isExpanded
                      ? "rounded-t-xl rounded-b-none border-emerald-300 dark:border-emerald-700 shadow-sm"
                      : "rounded-xl border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600",
                  ].join(" ")}>
                    <button
                      type="button"
                      onClick={() => setExpandedFixtureIds((prev) => ({ ...prev, [match.id]: !prev[match.id] }))}
                      aria-expanded={isExpanded}
                      aria-controls={`fixture-${match.id}`}
                      className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 min-h-[60px] rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                          vs {opponent.replace(" 1st XI", "")}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium">{formatDate(match.date)}</span>
                          <span>&middot;</span>
                          <span>{match.time ?? "TBA"}</span>
                          <span>&middot;</span>
                          <span className="truncate max-w-[200px]">{match.venue}</span>
                        </div>
                        <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300 min-h-[36px]">
                          {isExpanded ? "Hide details" : "Tap to see top batters, bowlers & match details"}
                          <svg
                            viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${isExpanded ? "rotate-90" : "rotate-0"}`}
                          >
                            <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z" clipRule="evenodd" />
                          </svg>
                        </span>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="hidden sm:flex items-center gap-2">
                          <span className="inline-flex items-center px-2 py-1 rounded-md bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                            {dashboardData.availability.inCount} IN
                          </span>
                        </div>
                        <svg
                          viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
                          className={`h-5 w-5 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                        >
                          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </button>
                  </div>

                  {isExpanded && (
                    <div
                      id={`fixture-${match.id}`}
                      className="rounded-b-xl border border-t-0 border-emerald-300 dark:border-emerald-700 bg-gradient-to-br from-white via-slate-50/80 to-emerald-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/15 shadow-sm overflow-hidden"
                    >
                      <div className="p-5 space-y-5">
                        {hasOpposition ? (
                          <>
                            {/* Recent Form */}
                            {match.opposition?.recentForm && (() => {
                              const form = getRecentFormSummary(match.opposition.recentForm);
                              const profile = getOppositionProfile(match);
                              return (
                                <div className="space-y-4">
                                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/40 space-y-3">
                                    <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                                      Recent Form (Last 5)
                                    </p>
                                    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-3">
                                      <div className="flex items-center justify-center gap-2">
                                        {form.tokens.map((token, i) => (
                                          <div key={`${token}-${i}`} className="inline-flex items-center gap-2">
                                            <span className={`h-8 w-8 inline-flex items-center justify-center rounded-md border text-xs font-bold ${resultTokenClasses[token] ?? ""}`}>
                                              {token}
                                            </span>
                                            {i < form.tokens.length - 1 && <span className="h-px w-2.5 bg-slate-300 dark:bg-slate-600" />}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                    <div className="rounded-lg border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/80 dark:bg-indigo-950/25 p-3 space-y-1">
                                      <p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">AI Insight</p>
                                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{form.breakdownInference}</p>
                                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                                        Last 5: {form.wins}W &middot; {form.losses}L &middot; {form.draws}D. Use the first 4-6 overs to test pressure tolerance.
                                      </p>
                                    </div>
                                  </div>

                                  {/* Strength Profile Bars */}
                                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/40 space-y-3">
                                    <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                                      Opposition Strength Profile
                                    </p>
                                    <div className="space-y-2.5">
                                      {strengthBarConfig.map((bar) => {
                                        const value = profile[bar.key];
                                        return (
                                          <div key={bar.key} className="flex items-center gap-3">
                                            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 w-32 flex-shrink-0">{bar.label}</span>
                                            <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                              <div className={`h-full rounded-full transition-all duration-500 ${bar.cls}`} style={{ width: `${value}%` }} />
                                            </div>
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 w-10 text-right tabular-nums">{value}%</span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}

                            {/* Top Batters / Bowlers Grid */}
                            <div className="space-y-2">
                              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                                Top Performers
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-2">
                                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Batters</p>
                                  {topBatters.map((p) => (
                                    <button
                                      key={p.id}
                                      type="button"
                                      onClick={() => openAiDrawer(`What is the best plan against ${p.name}?`, `vs ${opponent}`)}
                                      className="group w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-900/50 active:bg-slate-100 dark:active:bg-slate-800 transition-colors"
                                    >
                                      <div className="flex items-start gap-3 min-w-0">
                                        <div className="h-9 w-9 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                          {getInitials(p.name)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center gap-2">
                                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap ${oppositionRoleBadgeClasses(p.role)}`}>
                                              {formatOppositionRole(p.role)}
                                            </span>
                                          </div>
                                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                                            {typeof p.stats?.runs === "number" ? `${p.stats.runs} runs` : "\u2014"} &middot;{" "}
                                            {typeof p.stats?.average === "number" ? `Avg ${p.stats.average}` : "Avg \u2014"}
                                          </p>
                                        </div>
                                        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-slate-400 group-hover:text-slate-500 dark:text-slate-500 dark:group-hover:text-slate-400">
                                          <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                                <div className="space-y-2">
                                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bowlers</p>
                                  {topBowlers.map((p) => (
                                    <button
                                      key={p.id}
                                      type="button"
                                      onClick={() => openAiDrawer(`What is the best plan against ${p.name}?`, `vs ${opponent}`)}
                                      className="group w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-900/50 active:bg-slate-100 dark:active:bg-slate-800 transition-colors"
                                    >
                                      <div className="flex items-start gap-3 min-w-0">
                                        <div className="h-9 w-9 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                          {getInitials(p.name)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center gap-2">
                                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap ${oppositionRoleBadgeClasses(p.role)}`}>
                                              {formatOppositionRole(p.role)}
                                            </span>
                                          </div>
                                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                                            {typeof p.stats?.wickets === "number" ? `${p.stats.wickets} wkts` : "\u2014"} &middot;{" "}
                                            {typeof p.stats?.economy === "number" ? `Econ ${p.stats.economy}` : "Econ \u2014"}
                                          </p>
                                        </div>
                                        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-slate-400 group-hover:text-slate-500 dark:text-slate-500 dark:group-hover:text-slate-400">
                                          <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Strength / Weakness Cards */}
                            {(() => {
                              const profile = getOppositionProfile(match);
                              return (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div className="rounded-xl bg-emerald-50/60 dark:bg-emerald-900/15 border border-emerald-200/60 dark:border-emerald-800/40 p-4">
                                    <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">Their Strength</p>
                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{profile.strengthInsight}</p>
                                  </div>
                                  <div className="rounded-xl bg-rose-50/60 dark:bg-rose-900/15 border border-rose-200/60 dark:border-rose-800/40 p-4">
                                    <p className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider mb-1">Our Opportunity</p>
                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{profile.weaknessInsight}</p>
                                  </div>
                                </div>
                              );
                            })()}
                          </>
                        ) : (
                          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-200/70 dark:border-slate-700/50 p-6 text-center">
                            <p className="text-sm text-slate-500 dark:text-slate-400">No opposition scouting data available yet.</p>
                          </div>
                        )}

                        {/* Contextual AI Quick Questions */}
                        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/25 dark:via-violet-950/20 dark:to-purple-950/25 border border-indigo-200 dark:border-indigo-800 space-y-3">
                          <div className="flex items-center justify-between gap-4">
                            <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">Get AI intel on them</p>
                            <button
                              type="button"
                              onClick={() => openAiDrawer(undefined, `vs ${opponent}`)}
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition-colors whitespace-nowrap min-h-[44px]"
                            >
                              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" aria-hidden="true"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                              Ask AI
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {[
                              { label: "Batting plan", icon: (
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></svg>
                              ), q: `What batting approach should we take against ${opponent}?` },
                              { label: "Key bowler to watch", icon: (
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                              ), q: `Who is ${opponent}'s most dangerous bowler and how do we handle them?` },
                              { label: "Tactical edge", icon: (
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>
                              ), q: `What tactical adjustments give us an edge against ${opponent}?` },
                            ].map((tile) => (
                              <button
                                key={tile.label}
                                type="button"
                                onClick={() => openAiDrawer(tile.q, `vs ${opponent}`)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-white/70 dark:bg-slate-900/50 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 hover:bg-white dark:hover:bg-slate-900 transition-colors"
                              >
                                {tile.icon}
                                {tile.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── B3. Own Team Pulse ─────────────────────────────────────── */}
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-800/80 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">Your squad right now</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Form, depth, and who&apos;s firing.
              </p>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-2">
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Win Rate</p>
                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{winRatePct}%</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Last {recentForm.length} matches</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-2">
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Batting Strength</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-50">{dashboardData.teamPulse.battingStrengthPct}%</p>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-500" style={{ width: `${dashboardData.teamPulse.battingStrengthPct}%` }} />
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-2">
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bowling Strength</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-50">{dashboardData.teamPulse.bowlingStrengthPct}%</p>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: `${dashboardData.teamPulse.bowlingStrengthPct}%` }} />
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-2">
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Recent Form</p>
                <div className="flex items-center gap-1.5">
                  {recentForm.map((r, i) => (
                    <span key={`form-${i}`} className={`h-7 w-7 inline-flex items-center justify-center rounded text-[11px] font-bold border ${resultTokenClasses[r]}`}>
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Squad Snapshot */}
            {(() => {
              const { roleCoverage } = dashboardData.selection;
              const confirmed = dashboardData.availability.inCount;
              const thin: string[] = [];
              if (roleCoverage.BAT < 4) thin.push(`batting (${roleCoverage.BAT} confirmed)`);
              if (roleCoverage.BOWL < 3) thin.push(`bowling (${roleCoverage.BOWL} confirmed)`);
              if (roleCoverage.WK === 0) thin.push("no confirmed wicket keeper");
              const insight =
                thin.length === 0
                  ? `${confirmed} players confirmed across all roles — squad depth looks comfortable for selection.`
                  : `${confirmed} confirmed — heads up: ${thin.join(" and ")}.`;
              return (
                <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 border border-slate-200 dark:border-slate-700">
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Squad Snapshot</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{insight}</p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">{roleSummary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAiDrawer("Analyse my squad's role coverage for the next match", "Team analysis")}
                    className="flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors min-h-[36px] whitespace-nowrap"
                  >
                    Ask AI
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              );
            })()}

            {/* Top Contributors */}
            <div className="space-y-3">
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">Top Contributors by Role</p>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {([
                  { label: "Batter", code: "BAT" as RoleCode, player: dashboardData.teamPulse.topContributors.batter, stat: (p: Player) => `${p.metrics.runs} runs \u00b7 Avg ${p.metrics.average.toFixed(1)}` },
                  { label: "Bowler", code: "BOWL" as RoleCode, player: dashboardData.teamPulse.topContributors.bowler, stat: (p: Player) => `${p.metrics.wickets} wkts \u00b7 Econ ${p.metrics.economy.toFixed(1)}` },
                  { label: "All-rounder", code: "AR" as RoleCode, player: dashboardData.teamPulse.topContributors.allRounder, stat: (p: Player) => `${p.metrics.runs} runs \u00b7 ${p.metrics.wickets} wkts` },
                  { label: "Wicket Keeper", code: "WK" as RoleCode, player: dashboardData.teamPulse.topContributors.wicketKeeper, stat: (p: Player) => `${p.metrics.runs} runs \u00b7 ${p.ratings.consistency} consistency` },
                ]).map((contrib) => (
                  <div key={contrib.code} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{contrib.label}</p>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${roleBadgeClasses(contrib.code)}`}>{contrib.code}</span>
                    </div>
                    {contrib.player ? (
                      <>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">{contrib.player.name}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{contrib.stat(contrib.player)}</p>
                      </>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400">No data</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* In-Form Players & Key Absences */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-3">
                <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">In-Form Players</p>
                {dashboardData.selection.inFormPlayers.length > 0 ? (
                  <div className="space-y-2">
                    {dashboardData.selection.inFormPlayers.map((p) => (
                      <div key={p.id} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">{getInitials(p.name)}</span>
                          </div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{p.name}</p>
                        </div>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold flex-shrink-0 ${roleBadgeClasses(mapRoleToCode(p.primaryRole))}`}>
                          {mapRoleToCode(p.primaryRole)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">No standout form detected.</p>
                )}
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-3">
                <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wide">Key Absences</p>
                {dashboardData.selection.keyAbsences.length > 0 ? (
                  <div className="space-y-2">
                    {dashboardData.selection.keyAbsences.map((p) => (
                      <div key={p.id} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">{getInitials(p.name)}</span>
                          </div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{p.name}</p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${roleBadgeClasses(mapRoleToCode(p.primaryRole))}`}>
                            {mapRoleToCode(p.primaryRole)}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 text-[10px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            Out
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">No key absences detected.</p>
                )}
              </div>
            </div>

            {/* AI Team Insight */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/25 dark:via-violet-950/20 dark:to-purple-950/25 border border-indigo-200 dark:border-indigo-800 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">Ask AI about team balance</p>
                  <p className="text-xs text-indigo-900/80 dark:text-indigo-200/80 leading-relaxed">
                    Get advice on your best XI, role gaps, and partnerships to back this week.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openAiDrawer(undefined, "Team analysis")}
                  className="px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition-colors whitespace-nowrap min-h-[44px]"
                >
                  Ask AI
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  "Best XI for Saturday?",
                  "What's our biggest weakness?",
                  "Which partnerships should we back?",
                  "How to cover missing roles?",
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => openAiDrawer(q, "Team analysis")}
                    className="px-3 py-2 rounded-full text-xs font-semibold bg-white/70 dark:bg-slate-900/50 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 hover:bg-white dark:hover:bg-slate-900 transition-colors min-h-[36px]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── B4. Squad Readiness ────────────────────────────────────── */}
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-800/80 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-700/50 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">Who&apos;s available</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {dashboardData.availability.inCount} players confirmed, chasing {dashboardData.availability.unknownCount} more
                </p>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {(["All", "IN", "OUT", "Unknown"] as AvailabilityFilter[]).map((f) => {
                  const count = f === "All" ? teamPlayers.length
                    : f === "IN" ? dashboardData.availability.inCount
                    : f === "OUT" ? dashboardData.availability.outCount
                    : dashboardData.availability.unknownCount;
                  return (
                    <button
                      key={f}
                      onClick={() => setAvailabilityFilter(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[36px] ${
                        availabilityFilter === f
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                      }`}
                    >
                      {f === "All" ? "All" : f} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {filteredPlayers.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">No players in this category.</p>
            </div>
          ) : (
            <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredPlayers.map((p) => (
                <SquadPlayerCard key={p.id} player={p} />
              ))}
            </div>
          )}

          {dashboardData.availability.unknownCount > 0 && (
            <div className="px-5 py-3.5 bg-amber-50/60 dark:bg-amber-900/10 border-t border-amber-200/60 dark:border-amber-800/40">
              <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                {dashboardData.availability.unknownCount} player{dashboardData.availability.unknownCount > 1 ? "s" : ""} haven&apos;t responded yet. Consider sending a reminder.
              </p>
            </div>
          )}
        </section>

        {/* ── B5. Player Requests Teaser ─────────────────────────────── */}
        {pendingItems.length > 0 ? (
          <a
            href="/captain/requests"
            className="flex items-center justify-between px-5 py-4 rounded-2xl border border-rose-200/70 dark:border-rose-800/40 bg-rose-50/60 dark:bg-rose-900/10 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center min-w-[26px] h-[26px] rounded-full bg-rose-500 text-white text-xs font-bold px-1.5">
                {pendingItems.length}
              </span>
              <div>
                <p className="text-sm font-bold text-rose-800 dark:text-rose-200">
                  {pendingItems.length} player {pendingItems.length === 1 ? "request" : "requests"} pending
                </p>
                <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">
                  Stat corrections submitted by your squad — tap to review
                </p>
              </div>
            </div>
            <svg className="w-4 h-4 text-rose-500 dark:text-rose-400 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        ) : (
          <a
            href="/captain/requests"
            className="flex items-center justify-between px-5 py-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <svg className="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Player Requests</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">All caught up — no pending reviews</p>
              </div>
            </div>
            <svg className="w-4 h-4 text-slate-400 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        )}

          </>
        ) : (
          <CaptainPerformanceContent onOpenAi={(prefill) => openAiDrawer(prefill, "Your captaincy")} />
        )}

      {/* ── Ask AI Drawer ────────────────────────────────────────────── */}
      {aiDrawerOpen && (
        <>
          <div
            className="fixed inset-0 z-[60] bg-black/30 backdrop-blur-[2px] transition-opacity"
            onClick={() => setAiDrawerOpen(false)}
          />
          <div
            ref={drawerRef}
            className="fixed top-0 right-0 z-[70] w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-indigo-50/50 dark:bg-indigo-950/20">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" aria-hidden="true"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </div>
                <span className="text-sm font-bold text-indigo-900 dark:text-indigo-100">Ask AI</span>
              </div>
              <button
                onClick={() => setAiDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
                aria-label="Close Ask AI"
              >
                <svg className="w-5 h-5 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-hidden p-3">
              <Suspense fallback={<div className="flex items-center justify-center h-full text-sm text-slate-400">Loading Ask AI...</div>}>
                <ChatPanel
                  contextLabel={aiContext}
                  quickQuestions={captainQuickQuestions}
                  prefillQuestion={aiPrefill}
                  matchOptions={matchOptions}
                />
              </Suspense>
            </div>
          </div>
        </>
      )}
    </div>
  );
}


/* ─── Sub-Components ──────────────────────────────────────────────────── */

function SquadPlayerCard({ player }: { player: Player }) {
  const availabilityConfig = {
    IN: {
      label: "Available",
      dot: "bg-emerald-500",
      pill: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300",
      border: "border-l-emerald-400 dark:border-l-emerald-500",
      avatar: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300",
    },
    OUT: {
      label: "Not available",
      dot: "bg-rose-500",
      pill: "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300",
      border: "border-l-rose-400 dark:border-l-rose-500",
      avatar: "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300",
    },
    Unknown: {
      label: "Unknown",
      dot: "bg-amber-500",
      pill: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
      border: "border-l-amber-400 dark:border-l-amber-500",
      avatar: "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300",
    },
  };

  const isKnown = player.availability === "IN" || player.availability === "OUT";
  const statusKey = isKnown ? (player.availability as "IN" | "OUT") : "Unknown";
  const config = availabilityConfig[statusKey];
  const roleCode = mapRoleToCode(player.primaryRole);

  return (
    <div className={`rounded-xl border border-slate-200 dark:border-slate-700 border-l-4 ${config.border} bg-white dark:bg-slate-800/80 p-4 space-y-3 hover:shadow-sm transition-shadow`}>
      {/* Header row: avatar + name + status pill */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${config.avatar}`}>
            <span className="text-xs font-bold">{getInitials(player.name)}</span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-50 truncate leading-tight">{player.name}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{player.primaryRole}</p>
          </div>
        </div>
        <span className={`flex-shrink-0 inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-semibold ${config.pill}`}>
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />
          {config.label}
        </span>
      </div>

      {/* Stats + role badge */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/50">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span><span className="font-semibold text-slate-700 dark:text-slate-200">{player.metrics.runs}</span> runs</span>
          <span className="text-slate-300 dark:text-slate-600">·</span>
          <span><span className="font-semibold text-slate-700 dark:text-slate-200">{player.metrics.wickets}</span> wkts</span>
        </div>
        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${roleBadgeClasses(roleCode)}`}>
          {roleCode}
        </span>
      </div>
    </div>
  );
}
