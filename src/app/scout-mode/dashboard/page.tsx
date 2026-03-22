"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { mockPlayers } from "@/lib/mock/players";
import { mockMatches } from "@/lib/mock/matches";
import type { Player } from "@/lib/types/player";
import type { Match } from "@/lib/types/match";
import {
  SparklesIcon,
  FunnelIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  BookmarkIcon,
  TableCellsIcon,
  UserGroupIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline";

type SortDir = "asc" | "desc";

type BatterRow = {
  id: string;
  name: string;
  club: string;
  team: string;
  division: string;
  role: Player["primaryRole"];
  availability: Player["availability"];
  runs: number;
  strikeRate: number;
  average: number;
};

type BowlerRow = {
  id: string;
  name: string;
  club: string;
  team: string;
  division: string;
  role: Player["primaryRole"];
  availability: Player["availability"];
  wickets: number;
  economy: number;
  strikeRate: number;
  average: number;
};

type BatterSortKey = "name" | "role" | "availability" | "runs" | "average" | "strikeRate";
type BowlerSortKey = "name" | "role" | "availability" | "wickets" | "economy" | "average" | "strikeRate";

const ROWS_PER_PAGE = 6;

export default function ScoutModeDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAuthReady } = useAuth();

  useEffect(() => {
    if (!isAuthReady) return;
    if (!isAuthenticated) {
      router.replace("/scout-mode/auth");
    } else if (!user?.hasScoutMode) {
      router.replace("/scout-mode/unlock");
    }
  }, [isAuthReady, isAuthenticated, user, router]);

  const seasons = useMemo(() => {
    const unique = Array.from(new Set(mockMatches.map((m: Match) => m.season)));
    return unique.sort((a, b) => Number(a) - Number(b));
  }, []);
  const currentSeason = seasons[seasons.length - 1] ?? "2025";

  const [season, setSeason] = useState(currentSeason);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [availFilter, setAvailFilter] = useState<string>("all");
  const [divisionFilter, setDivisionFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"batters" | "bowlers">("batters");

  const [batterSortKey, setBatterSortKey] = useState<BatterSortKey>("runs");
  const [batterSortDir, setBatterSortDir] = useState<SortDir>("desc");
  const [bowlerSortKey, setBowlerSortKey] = useState<BowlerSortKey>("wickets");
  const [bowlerSortDir, setBowlerSortDir] = useState<SortDir>("desc");

  const [batterPage, setBatterPage] = useState(0);
  const [bowlerPage, setBowlerPage] = useState(0);

  const divisions = useMemo(() => {
    return Array.from(new Set(mockPlayers.map((p) => p.division))).sort();
  }, []);

  const seasonProspects = useMemo(() => {
    const baseYear = 2024;
    const seasonYear = Number(season);
    const delta = Number.isFinite(seasonYear) ? seasonYear - baseYear : 0;
    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
    const runFactor = 1 + delta * 0.08;
    const wicketFactor = 1 + delta * 0.06;

    const toBatterRow = (p: Player): BatterRow | null => {
      if (p.primaryRole !== "Batter" && p.primaryRole !== "Wicket Keeper" && p.primaryRole !== "All-rounder") return null;
      return {
        id: p.id,
        name: p.name,
        club: p.club,
        team: p.team,
        division: p.division,
        role: p.primaryRole,
        availability: p.availability,
        runs: Math.round(p.metrics.runs * runFactor),
        strikeRate: clamp(p.metrics.strikeRate + delta * 2.5, 35, 220),
        average: clamp(p.metrics.average + delta * 0.9, 5, 90),
      };
    };

    const toBowlerRow = (p: Player): BowlerRow | null => {
      if (p.primaryRole !== "Bowler" && p.primaryRole !== "All-rounder") return null;
      return {
        id: p.id,
        name: p.name,
        club: p.club,
        team: p.team,
        division: p.division,
        role: p.primaryRole,
        availability: p.availability,
        wickets: Math.round(p.metrics.wickets * wicketFactor),
        economy: clamp(p.metrics.economy + delta * 0.15, 2, 12),
        strikeRate: clamp(p.metrics.strikeRate + delta * 2.0, 25, 220),
        average: clamp(p.metrics.average + delta * 0.7, 5, 90),
      };
    };

    return {
      batters: mockPlayers.map(toBatterRow).filter(Boolean) as BatterRow[],
      bowlers: mockPlayers.map(toBowlerRow).filter(Boolean) as BowlerRow[],
    };
  }, [season]);

  const filteredBatters = useMemo(() => {
    let result = seasonProspects.batters;
    if (roleFilter !== "all") result = result.filter((r) => r.role === roleFilter);
    if (availFilter !== "all") result = result.filter((r) => r.availability === availFilter);
    if (divisionFilter !== "all") result = result.filter((r) => r.division === divisionFilter);

    const sorted = [...result].sort((a, b) => {
      const dir = batterSortDir === "asc" ? 1 : -1;
      if (batterSortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (batterSortKey === "role") return a.role.localeCompare(b.role) * dir;
      if (batterSortKey === "availability") return a.availability.localeCompare(b.availability) * dir;
      return (a[batterSortKey] - b[batterSortKey]) * dir;
    });
    return sorted;
  }, [seasonProspects.batters, roleFilter, availFilter, divisionFilter, batterSortKey, batterSortDir]);

  const filteredBowlers = useMemo(() => {
    let result = seasonProspects.bowlers;
    if (roleFilter !== "all") result = result.filter((r) => r.role === roleFilter);
    if (availFilter !== "all") result = result.filter((r) => r.availability === availFilter);
    if (divisionFilter !== "all") result = result.filter((r) => r.division === divisionFilter);

    const sorted = [...result].sort((a, b) => {
      const dir = bowlerSortDir === "asc" ? 1 : -1;
      if (bowlerSortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (bowlerSortKey === "role") return a.role.localeCompare(b.role) * dir;
      if (bowlerSortKey === "availability") return a.availability.localeCompare(b.availability) * dir;
      return (a[bowlerSortKey] - b[bowlerSortKey]) * dir;
    });
    return sorted;
  }, [seasonProspects.bowlers, roleFilter, availFilter, divisionFilter, bowlerSortKey, bowlerSortDir]);

  const paginatedBatters = filteredBatters.slice(batterPage * ROWS_PER_PAGE, (batterPage + 1) * ROWS_PER_PAGE);
  const paginatedBowlers = filteredBowlers.slice(bowlerPage * ROWS_PER_PAGE, (bowlerPage + 1) * ROWS_PER_PAGE);
  const totalBatterPages = Math.max(1, Math.ceil(filteredBatters.length / ROWS_PER_PAGE));
  const totalBowlerPages = Math.max(1, Math.ceil(filteredBowlers.length / ROWS_PER_PAGE));

  useEffect(() => { setBatterPage(0); }, [roleFilter, availFilter, divisionFilter, season]);
  useEffect(() => { setBowlerPage(0); }, [roleFilter, availFilter, divisionFilter, season]);

  // AI Player Finder
  const [question, setQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState<{
    summary: string;
    batters?: Array<{ id: string; name: string; team: string; metric: string }>;
    bowlers?: Array<{ id: string; name: string; team: string; metric: string }>;
  } | null>(null);

  function handleAsk() {
    const q = question.trim().toLowerCase();
    if (!q) return;

    const mentionsBatters = /batter|runs|strike|average|bat/i.test(q);
    const mentionsBowlers = /bowler|wicket|wickets|economy|econ|pace|spin/i.test(q);
    const wantsPace = /pace|fast/i.test(q);
    const wantsSpin = /spin/i.test(q);
    const wantsWickets = /wicket/i.test(q);

    const sortedBatters = [...seasonProspects.batters].sort((a, b) => {
      if (/average/.test(q)) return b.average - a.average;
      if (/(sr|strike rate|strike)/.test(q)) return b.strikeRate - a.strikeRate;
      return b.runs - a.runs;
    });
    const sortedBowlers = [...seasonProspects.bowlers].sort((a, b) => {
      if (wantsWickets) return b.wickets - a.wickets;
      if (/(econ|economy)/.test(q)) return a.economy - b.economy;
      return b.wickets - a.wickets;
    });

    const topBatters = sortedBatters.slice(0, 4);
    const topBowlers = sortedBowlers.slice(0, 4);

    setAiAnswer({
      summary: `Results for season ${season}. Here are the top prospects matching your query.`,
      ...(mentionsBatters || (!mentionsBatters && !mentionsBowlers)
        ? { batters: topBatters.map((b) => ({ id: b.id, name: b.name, team: b.team, metric: `Runs ${b.runs} · Avg ${b.average.toFixed(1)} · SR ${b.strikeRate.toFixed(1)}` })) }
        : {}),
      ...(mentionsBowlers || (!mentionsBatters && !mentionsBowlers) || wantsPace || wantsSpin
        ? { bowlers: topBowlers.map((b) => ({ id: b.id, name: b.name, team: b.team, metric: `Wkts ${b.wickets} · Econ ${b.economy.toFixed(1)} · Avg ${b.average.toFixed(1)}` })) }
        : {}),
    });
    setQuestion("");
  }

  if (!isAuthReady || !isAuthenticated || !user?.hasScoutMode) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const selectClass =
    "px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500";

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
      {/* Dashboard header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
              Scout Mode Active
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Scout Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Welcome back, {user.name}. Browse the full league data below.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled
            title="Coming soon"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 text-sm text-slate-400 dark:text-slate-500 cursor-not-allowed"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export
          </button>
          <button
            type="button"
            disabled
            title="Coming soon"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 text-sm text-slate-400 dark:text-slate-500 cursor-not-allowed"
          >
            <BookmarkIcon className="w-4 h-4" />
            Shortlist
          </button>
        </div>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatCard icon={UserGroupIcon} label="Total Batters" value={String(seasonProspects.batters.length)} />
        <StatCard icon={UserGroupIcon} label="Total Bowlers" value={String(seasonProspects.bowlers.length)} />
        <StatCard icon={CalendarDaysIcon} label="Seasons" value={String(seasons.length)} />
        <StatCard icon={TableCellsIcon} label="Divisions" value={String(divisions.length)} />
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
        <FunnelIcon className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
        <select value={season} onChange={(e) => setSeason(e.target.value)} className={selectClass}>
          {seasons.map((s) => (
            <option key={s} value={s}>
              {s === currentSeason ? `Current (${s})` : `Season ${s}`}
            </option>
          ))}
        </select>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className={selectClass}>
          <option value="all">All Roles</option>
          <option value="Batter">Batter</option>
          <option value="Bowler">Bowler</option>
          <option value="All-rounder">All-rounder</option>
          <option value="Wicket Keeper">Wicket Keeper</option>
        </select>
        <select value={availFilter} onChange={(e) => setAvailFilter(e.target.value)} className={selectClass}>
          <option value="all">Any Availability</option>
          <option value="IN">Available (IN)</option>
          <option value="OUT">Unavailable (OUT)</option>
        </select>
        <select value={divisionFilter} onChange={(e) => setDivisionFilter(e.target.value)} className={selectClass}>
          <option value="all">All Divisions</option>
          {divisions.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        {(roleFilter !== "all" || availFilter !== "all" || divisionFilter !== "all") && (
          <button
            type="button"
            onClick={() => { setRoleFilter("all"); setAvailFilter("all"); setDivisionFilter("all"); }}
            className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Mobile tab toggle */}
      <div className="flex lg:hidden rounded-xl bg-slate-100 dark:bg-slate-800 p-1 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("batters")}
          className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
            activeTab === "batters"
              ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
              : "text-slate-500 dark:text-slate-400"
          }`}
        >
          Batters ({filteredBatters.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("bowlers")}
          className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
            activeTab === "bowlers"
              ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
              : "text-slate-500 dark:text-slate-400"
          }`}
        >
          Bowlers ({filteredBowlers.length})
        </button>
      </div>

      {/* Tables grid */}
      <div className="flex flex-col lg:flex-row lg:items-start gap-6 mb-10">
        <div className={`min-w-0 flex-1 ${activeTab !== "batters" ? "hidden lg:block" : ""}`}>
          <DashboardTable
            title="Batters"
            count={filteredBatters.length}
            columns={[
              { key: "name", label: "Player", align: "left" },
              { key: "role", label: "Role", align: "left", hideOnMobile: true },
              { key: "availability", label: "Avail", align: "right", hideOnMobile: true },
              { key: "runs", label: "Runs", align: "right" },
              { key: "average", label: "Avg", align: "right" },
              { key: "strikeRate", label: "SR", align: "right" },
            ]}
            rows={paginatedBatters}
            sortKey={batterSortKey}
            sortDir={batterSortDir}
            onSort={(key) => {
              const k = key as BatterSortKey;
              setBatterSortDir(k === batterSortKey ? (batterSortDir === "asc" ? "desc" : "asc") : "desc");
              setBatterSortKey(k);
            }}
            renderCell={(row, col) => {
              const r = row as BatterRow;
              switch (col) {
                case "name":
                  return (
                    <Link
                      href={`/players/card/${r.id}`}
                      className="font-medium text-slate-900 dark:text-slate-100 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline underline-offset-2"
                    >
                      {r.name}
                    </Link>
                  );
                case "role":
                  return <span className="text-slate-600 dark:text-slate-400">{r.role}</span>;
                case "availability":
                  return <AvailBadge status={r.availability} />;
                case "runs":
                  return <span className="font-bold text-slate-900 dark:text-slate-100">{r.runs}</span>;
                case "average":
                  return <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{r.average.toFixed(1)}</span>;
                case "strikeRate":
                  return <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{r.strikeRate.toFixed(1)}</span>;
                default:
                  return null;
              }
            }}
            page={batterPage}
            totalPages={totalBatterPages}
            onPageChange={setBatterPage}
          />
        </div>

        <div className={`min-w-0 flex-1 ${activeTab !== "bowlers" ? "hidden lg:block" : ""}`}>
          <DashboardTable
            title="Bowlers"
            count={filteredBowlers.length}
            columns={[
              { key: "name", label: "Player", align: "left" },
              { key: "role", label: "Role", align: "left", hideOnMobile: true },
              { key: "availability", label: "Avail", align: "right", hideOnMobile: true },
              { key: "wickets", label: "Wkts", align: "right" },
              { key: "economy", label: "Econ", align: "right" },
              { key: "average", label: "Avg", align: "right" },
              { key: "strikeRate", label: "SR", align: "right" },
            ]}
            rows={paginatedBowlers}
            sortKey={bowlerSortKey}
            sortDir={bowlerSortDir}
            onSort={(key) => {
              const k = key as BowlerSortKey;
              setBowlerSortDir(k === bowlerSortKey ? (bowlerSortDir === "asc" ? "desc" : "asc") : "desc");
              setBowlerSortKey(k);
            }}
            renderCell={(row, col) => {
              const r = row as BowlerRow;
              switch (col) {
                case "name":
                  return (
                    <Link
                      href={`/players/card/${r.id}`}
                      className="font-medium text-slate-900 dark:text-slate-100 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline underline-offset-2"
                    >
                      {r.name}
                    </Link>
                  );
                case "role":
                  return <span className="text-slate-600 dark:text-slate-400">{r.role}</span>;
                case "availability":
                  return <AvailBadge status={r.availability} />;
                case "wickets":
                  return <span className="font-bold text-slate-900 dark:text-slate-100">{r.wickets}</span>;
                case "economy":
                  return <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">{r.economy.toFixed(1)}</span>;
                case "average":
                  return <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{r.average.toFixed(1)}</span>;
                case "strikeRate":
                  return <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{r.strikeRate.toFixed(1)}</span>;
                default:
                  return null;
              }
            }}
            page={bowlerPage}
            totalPages={totalBowlerPages}
            onPageChange={setBowlerPage}
          />
        </div>
      </div>

      {/* AI Player Finder */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <SparklesIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">AI Player Finder</h2>
          <span className="text-xs text-slate-400 font-medium ml-auto">Season {season}</span>
        </div>

        <div className="flex gap-2 mb-3">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-400 dark:placeholder-slate-500"
              placeholder="Ask about players, e.g. 'Best pace bowlers available this season'"
            />
          </div>
          <button
            type="button"
            onClick={handleAsk}
            disabled={!question.trim()}
            className="px-4 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Ask
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {["Show me the best run scorers", "Bowlers taking wickets", "Suggest a pace bowler", "Most consistent this season"].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => { setQuestion(q); }}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {aiAnswer && (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">{aiAnswer.summary}</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {aiAnswer.batters && aiAnswer.batters.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Batters</p>
                  {aiAnswer.batters.map((b) => (
                    <Link
                      key={b.id}
                      href={`/players/card/${b.id}`}
                      className="block p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors"
                    >
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{b.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{b.team}</p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-1">{b.metric}</p>
                    </Link>
                  ))}
                </div>
              )}
              {aiAnswer.bowlers && aiAnswer.bowlers.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Bowlers</p>
                  {aiAnswer.bowlers.map((b) => (
                    <Link
                      key={b.id}
                      href={`/players/card/${b.id}`}
                      className="block p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors"
                    >
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{b.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{b.team}</p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-1">{b.metric}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
      <div className="flex items-center gap-2 mb-1">
        <Icon className="w-4 h-4 text-slate-400" />
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</span>
      </div>
      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
    </div>
  );
}

function AvailBadge({ status }: { status: "IN" | "OUT" }) {
  return (
    <span
      className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${
        status === "IN"
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
          : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200"
      }`}
    >
      {status}
    </span>
  );
}

function SortIndicator({ dir }: { dir: SortDir }) {
  return (
    <span className="inline-flex items-center justify-center w-4 h-4">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {dir === "asc" ? <path d="M7 14l5-5 5 5" /> : <path d="M7 10l5 5 5-5" />}
      </svg>
    </span>
  );
}

interface ColumnDef {
  key: string;
  label: string;
  align: "left" | "right";
  hideOnMobile?: boolean;
}

function DashboardTable({
  title,
  count,
  columns,
  rows,
  sortKey,
  sortDir,
  onSort,
  renderCell,
  page,
  totalPages,
  onPageChange,
}: {
  title: string;
  count: number;
  columns: ColumnDef[];
  rows: Array<Record<string, unknown>>;
  sortKey: string;
  sortDir: SortDir;
  onSort: (key: string) => void;
  renderCell: (row: Record<string, unknown>, colKey: string) => React.ReactNode;
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden shadow-sm">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{count} prospects</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 ${col.align === "left" ? "text-left" : "text-right"} ${col.hideOnMobile ? "hidden sm:table-cell" : ""}`}
                  aria-sort={sortKey === col.key ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                >
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wide font-semibold text-slate-600 dark:text-slate-300 hover:opacity-80 transition-opacity"
                    onClick={() => onSort(col.key)}
                  >
                    {col.label}
                    {sortKey === col.key && <SortIndicator dir={sortDir} />}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id as string}
                className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 ${col.align === "left" ? "" : "text-right"} ${col.hideOnMobile ? "hidden sm:table-cell" : ""}`}
                  >
                    {renderCell(row, col.key)}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-slate-400">
                  No prospects match your current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <button
            type="button"
            disabled={page === 0}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeftIcon className="w-3.5 h-3.5" />
            Prev
          </button>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Page {page + 1} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <ChevronRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
