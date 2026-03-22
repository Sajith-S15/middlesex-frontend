"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mockMatches } from "@/lib/mock/matches";
import { getPlayerById, getCurrentPlayer } from "@/lib/mockDataClient";
import { useAuth } from "@/contexts/AuthContext";
import { loadAvailability, saveAvailability, type AvailabilityStatus } from "@/lib/availabilityStore";
import { ChatPanel } from "@/components/ai/ChatPanel";
import type { Match } from "@/lib/types/match";
import { mockPlayers } from "@/lib/mock/players";
import type { Player, RoleCode, TeamPerformanceKpis } from "@/lib/types/player";
import { PlayerFifaCard } from "@/components/players/PlayerFifaCard";
import { PlayerMetricsGrid } from "@/components/players/PlayerMetricsGrid";
import { SeasonFormTrend } from "@/components/players/SeasonFormTrend";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function PlayerDashboardContent() {
  const { user } = useAuth();
  const player = user
    ? getPlayerById(user.playerId) ?? getCurrentPlayer()
    : getCurrentPlayer();

  // Get upcoming fixtures (matches with id starting with 'f')
  const upcomingFixtures = mockMatches.filter((m) => m.id.startsWith("f")).slice(0, 5);
  const primaryFixtures = upcomingFixtures.slice(0, 3);
  const moreFixtures: Match[] = [];
  const showMoreFixtures = false;
  const setShowMoreFixtures = (_updater: (value: boolean) => boolean) => {};
  const [expandedFixtureIds, setExpandedFixtureIds] = useState<Record<string, boolean>>({});
  const [showAllOpponentsByMatch, setShowAllOpponentsByMatch] = useState<Record<string, boolean>>({});

  const playerId = player.id;
  const homeTeamName = player.team;
  const router = useRouter();

  // Per-match availability (persistent)
  const [availabilityState, setAvailabilityState] = useState<Record<string, AvailabilityStatus>>({});
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setAvailabilityState(loadAvailability(playerId));
  }, [playerId]);

  useEffect(() => {
    saveAvailability(playerId, availabilityState);
    if (Object.keys(availabilityState).length > 0) setLastSavedAt(Date.now());
  }, [playerId, availabilityState]);

  // Match drawer state
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);
  const activeMatch = useMemo(
    () => (activeMatchId ? mockMatches.find((m) => m.id === activeMatchId) ?? null : null),
    [activeMatchId]
  );
  const [selectedOppositionPlayerKey, setSelectedOppositionPlayerKey] = useState<"topBatter" | "topBowler" | null>(null);
  const [selectedOppositionRosterPlayerId, setSelectedOppositionRosterPlayerId] = useState<string | null>(null);
  const [aiFocusOppositionPlayerId, setAiFocusOppositionPlayerId] = useState<string | null>(null);
  const [aiPrefillQuestion, setAiPrefillQuestion] = useState<string | null>(null);

  const prevActiveMatchIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!activeMatch) {
      prevActiveMatchIdRef.current = null;
      return;
    }

    // Only reset selection when switching between matches (not on initial open).
    if (prevActiveMatchIdRef.current && prevActiveMatchIdRef.current !== activeMatch.id) {
      setSelectedOppositionPlayerKey(null);
      setSelectedOppositionRosterPlayerId(null);
      setAiFocusOppositionPlayerId(null);
    }

    prevActiveMatchIdRef.current = activeMatch.id;
  }, [activeMatch?.id, activeMatch]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAiPrefillQuestion(null);
        setActiveMatchId(null);
      }
    }
    if (!activeMatch) return;
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeMatch]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", { weekday: "short", month: "short", day: "numeric" });
  };

  const formatTime = (timeStr?: string) => timeStr || "TBA";

  const getOpponentName = (match: Match, teamName: string) => {
    return match.homeTeam === teamName ? match.awayTeam : match.homeTeam;
  };

  const getMatchStatus = (match: Match): "live" | "upcoming" | "complete" => {
    if (match.result !== "TBD") return "complete";

    const matchDate = new Date(match.date);
    const now = new Date();
    const isSameDay =
      matchDate.getFullYear() === now.getFullYear() &&
      matchDate.getMonth() === now.getMonth() &&
      matchDate.getDate() === now.getDate();

    return isSameDay ? "live" : "upcoming";
  };

  const askAiMatchOptions = [...mockMatches]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map((match) => {
      const opponentName = getOpponentName(match, homeTeamName).replace(" 1st XI", "").replace("Ealing CC ", "");
      return {
        id: match.id,
        status: getMatchStatus(match),
        label: `${formatDate(match.date)} - ${opponentName}`,
      };
    });

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const a = parts[0]?.[0] ?? "?";
    const b = parts.length > 1 ? parts[parts.length - 1]?.[0] : "";
    return (a + b).toUpperCase();
  };

  const roleCodeFromPrimaryRole = (role: Player["primaryRole"]): RoleCode => {
    if (role === "Batter") return "BAT";
    if (role === "Bowler") return "BOWL";
    if (role === "Wicket Keeper") return "WK";
    return "AR";
  };

  const roleBadgeClassesByCode = (code: RoleCode) => {
    if (code === "BOWL") return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
    if (code === "BAT") return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200";
    if (code === "WK") return "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200";
    return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200";
  };

  const getRecentFormSummary = (recentForm: string) => {
    const tokens = recentForm
      .toUpperCase()
      .replace(/[^WLD]/g, " ")
      .split(/\s+/)
      .filter(Boolean);

    const last = tokens.slice(-5);
    const wins = last.filter((t) => t === "W").length;
    const losses = last.filter((t) => t === "L").length;
    const draws = last.filter((t) => t === "D").length;

    const breakdownInference =
      wins >= 3
        ? "They have converted most recent games into wins, so expect confidence and positive intent."
        : losses >= 3
          ? "They have dropped multiple recent games, so early pressure can increase unforced errors."
          : "Their outcomes are mixed, so this match is likely to be decided by execution in key phases.";

    return {
      tokens: last,
      wins,
      losses,
      draws,
      breakdownInference,
    };
  };

  const getOppositionRoster = (match: Match) => {
    const roster = match.opposition?.players ?? [];
    return [...roster].sort((a, b) => (b.performanceScore ?? 0) - (a.performanceScore ?? 0));
  };

  const getOppositionProfile = (match: Match) => {
    const players = match.opposition?.players ?? [];
    const clampPct = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
    if (players.length === 0) {
      return {
        battingStrength: 50,
        bowlingStrength: 50,
        fieldingPressure: 50,
        collapseRisk: 50,
        strengthInsight: "No strong edge visible from available data. Match control likely depends on discipline in key moments.",
        weaknessInsight: "Treat this opposition as balanced early and adapt after the first 4-5 overs.",
      };
    }

    const runValues = players.map((p) => (typeof p.stats?.runs === "number" ? p.stats.runs : 0));
    const wicketValues = players.map((p) => (typeof p.stats?.wickets === "number" ? p.stats.wickets : 0));
    const perfValues = players.map((p) => (typeof p.performanceScore === "number" ? p.performanceScore : 0));

    const topRuns = [...runValues].sort((a, b) => b - a).slice(0, 3);
    const topWickets = [...wicketValues].sort((a, b) => b - a).slice(0, 3);

    const avgTopRuns = topRuns.length ? topRuns.reduce((a, v) => a + v, 0) / topRuns.length : 0;
    const avgTopWickets = topWickets.length ? topWickets.reduce((a, v) => a + v, 0) / topWickets.length : 0;
    const avgPerf = perfValues.length ? perfValues.reduce((a, v) => a + v, 0) / perfValues.length : 0;

    const battingStrength = clampPct((avgTopRuns / 280) * 100);
    const bowlingStrength = clampPct((avgTopWickets / 18) * 100);
    const fieldingPressure = clampPct(avgPerf);
    const collapseRisk = clampPct(70 - battingStrength * 0.45 + (100 - fieldingPressure) * 0.2);

    let strengthInsight = "Balanced strengths across batting and bowling.";
    if (battingStrength >= bowlingStrength + 12) {
      strengthInsight = "Primary strength: batting momentum. They can build pressure quickly once set.";
    } else if (bowlingStrength >= battingStrength + 12) {
      strengthInsight = "Primary strength: bowling control. They can squeeze phases and force low-percentage shots.";
    } else if (fieldingPressure >= 70) {
      strengthInsight = "Primary strength: all-round field pressure and consistency.";
    }

    let weaknessInsight = "Weakness signal is moderate, so avoid overcommitting to one plan too early.";
    if (collapseRisk >= 60) {
      weaknessInsight = "Primary weakness: early-innings instability. Aggressive new-ball pressure can trigger mistakes.";
    } else if (fieldingPressure <= 50) {
      weaknessInsight = "Primary weakness: pressure sustainability. Long disciplined phases can expose drop-offs.";
    }

    return { battingStrength, bowlingStrength, fieldingPressure, collapseRisk, strengthInsight, weaknessInsight };
  };

  const formatOppositionRole = (role: string) => {
    if (role === "Wicket Keeper") return "WK";
    if (role === "All-rounder") return "AR";
    return role;
  };

  const roleBadgeClasses = (role: string) => {
    if (role === "Bowler") return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
    if (role === "Batter") return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200";
    if (role === "Wicket Keeper") return "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200";
    return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200";
  };

  const getOppositionPrimaryStat = (p: { role: string; stats?: any }) => {
    const s = p.stats ?? {};
    if (p.role === "Bowler") {
      const wickets = typeof s.wickets === "number" ? `${s.wickets} wkts` : null;
      const econ = typeof s.economy === "number" ? `Econ ${s.economy}` : null;
      return [wickets, econ].filter(Boolean).join(" • ");
    }
    const runs = typeof s.runs === "number" ? `${s.runs} runs` : null;
    const avg = typeof s.average === "number" ? `Avg ${s.average}` : null;
    return [runs, avg].filter(Boolean).join(" • ");
  };

  const getTopPerformer = (match: Match) => getOppositionRoster(match)[0] ?? null;

  const getTopBatters = (match: Match) => {
    const roster = match.opposition?.players ?? [];
    const batters = roster.filter((p) => p.role === "Batter" || p.role === "Wicket Keeper" || p.role === "All-rounder");
    return [...batters].sort((a, b) => {
      const ar = typeof a.stats?.runs === "number" ? a.stats.runs : -1;
      const br = typeof b.stats?.runs === "number" ? b.stats.runs : -1;
      if (br !== ar) return br - ar;
      const aa = typeof a.stats?.average === "number" ? a.stats.average : -1;
      const ba = typeof b.stats?.average === "number" ? b.stats.average : -1;
      return ba - aa;
    });
  };

  const getTopBowlers = (match: Match) => {
    const roster = match.opposition?.players ?? [];
    const bowlers = roster.filter((p) => p.role === "Bowler" || p.role === "All-rounder");
    return [...bowlers].sort((a, b) => {
      const aw = typeof a.stats?.wickets === "number" ? a.stats.wickets : -1;
      const bw = typeof b.stats?.wickets === "number" ? b.stats.wickets : -1;
      if (bw !== aw) return bw - aw;
      const ae = typeof a.stats?.economy === "number" ? a.stats.economy : Number.POSITIVE_INFINITY;
      const be = typeof b.stats?.economy === "number" ? b.stats.economy : Number.POSITIVE_INFINITY;
      return ae - be;
    });
  };

  const getOpponentStatsLineForList = (p: { role: string; stats?: any }) => {
    const s = p.stats ?? {};
    if (p.role === "Bowler") {
      const wickets = typeof s.wickets === "number" ? `${s.wickets} wkts` : null;
      const econ = typeof s.economy === "number" ? `Econ ${s.economy}` : null;
      return [wickets, econ].filter(Boolean).join(" • ");
    }
    if (p.role === "All-rounder") {
      const runs = typeof s.runs === "number" ? `${s.runs} runs` : null;
      const wickets = typeof s.wickets === "number" ? `${s.wickets} wkts` : null;
      const avg = typeof s.average === "number" ? `Avg ${s.average}` : null;
      const econ = typeof s.economy === "number" ? `Econ ${s.economy}` : null;
      return [runs, avg, wickets, econ].filter(Boolean).slice(0, 2).join(" • ");
    }
    const runs = typeof s.runs === "number" ? `${s.runs} runs` : null;
    const avg = typeof s.average === "number" ? `Avg ${s.average}` : null;
    return [runs, avg].filter(Boolean).join(" • ");
  };

  const activeOppositionRoster = useMemo(() => (activeMatch ? getOppositionRoster(activeMatch) : []), [activeMatch]);
  const selectedRosterPlayer = useMemo(() => {
    if (!activeMatch || !selectedOppositionRosterPlayerId) return null;
    return (activeMatch.opposition?.players ?? []).find((p) => p.id === selectedOppositionRosterPlayerId) ?? null;
  }, [activeMatch, selectedOppositionRosterPlayerId]);

  const aiFocusRosterPlayer = useMemo(() => {
    if (!activeMatch || !aiFocusOppositionPlayerId) return null;
    return (activeMatch.opposition?.players ?? []).find((p) => p.id === aiFocusOppositionPlayerId) ?? null;
  }, [activeMatch, aiFocusOppositionPlayerId]);

  const setAvailability = (matchId: string, status: AvailabilityStatus) => {
    setAvailabilityState((prev) => ({ ...prev, [matchId]: status }));
  };

  function AvailabilityHeaderToggle({
    matchId,
    value,
    onChange,
    disabled,
  }: {
    matchId: string;
    value: AvailabilityStatus;
    onChange: (next: AvailabilityStatus) => void;
    disabled?: boolean;
  }) {
    const isAvailable = value === "IN";
    const statusLabel = value === "UNKNOWN" ? "Not set" : value === "IN" ? "Available" : "Unavailable";
    const statusClasses =
      value === "UNKNOWN"
        ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700"
        : value === "IN"
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800"
          : "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200 border-rose-200 dark:border-rose-800";

    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={disabled}
          role="switch"
          aria-checked={isAvailable}
          onClick={() => onChange(isAvailable ? "OUT" : "IN")}
          className={[
            "relative inline-flex h-7 w-12 items-center rounded-full transition-colors border",
            "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900",
            disabled ? "opacity-60 cursor-not-allowed" : "",
            isAvailable
              ? "bg-emerald-600 border-emerald-600 focus:ring-emerald-500"
              : "bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 focus:ring-slate-400",
          ].join(" ")}
          aria-label={`Toggle availability for match ${matchId}`}
        >
          <span
            className={[
              "inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform",
              isAvailable ? "translate-x-6" : "translate-x-1",
            ].join(" ")}
          />
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange("UNKNOWN")}
          className={[
            "text-[11px] px-2 py-1 rounded-full border font-semibold whitespace-nowrap transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-indigo-500",
            disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-white dark:hover:bg-slate-900",
            statusClasses,
          ].join(" ")}
          aria-label="Reset availability to not set"
          title="Click to reset"
        >
          {statusLabel}
        </button>
      </div>
    );
  }

  function AvailabilityToggle({
    matchId,
    value,
    onChange,
    disabled,
  }: {
    matchId: string;
    value: AvailabilityStatus;
    onChange: (next: AvailabilityStatus) => void;
    disabled?: boolean;
  }) {
    const isAvailable = value === "IN";
    const isUnavailable = value === "OUT";
    const isUnknown = value === "UNKNOWN";
    const describedById = `availability-help-${matchId}`;

    return (
      <div className="space-y-2">
        <div className="flex items-stretch gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange("IN")}
            className={[
              "flex-1 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap",
              "border",
              "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900",
              disabled ? "opacity-60 cursor-not-allowed" : "",
              isAvailable
                ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 shadow-sm"
                : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 focus:ring-slate-400",
            ].join(" ")}
            aria-pressed={isAvailable}
            aria-describedby={describedById}
          >
            Available
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange("OUT")}
            className={[
              "flex-1 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap",
              "border",
              "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900",
              disabled ? "opacity-60 cursor-not-allowed" : "",
              isUnavailable
                ? "bg-rose-600 text-white border-rose-600 hover:bg-rose-700 focus:ring-rose-500 shadow-sm"
                : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 focus:ring-slate-400",
            ].join(" ")}
            aria-pressed={isUnavailable}
            aria-describedby={describedById}
          >
            Unavailable
          </button>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p id={describedById} className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Attendance only — captain selects the XI separately.
          </p>
          {!disabled && !isUnknown && (
            <button
              type="button"
              onClick={() => onChange("UNKNOWN")}
              className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>
        {isUnknown && (
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            Not set yet
          </div>
        )}
      </div>
    );
  }

  const nextMatch = upcomingFixtures[0] ?? null;
  const nextOpponentName = nextMatch ? getOpponentName(nextMatch, homeTeamName) : null;

  const teamPerf = useMemo<TeamPerformanceKpis>(() => {
    const played = mockMatches.filter((m) => m.id.startsWith("m")).length;
    const wins = Math.max(0, Math.round(played * 0.6));
    const losses = Math.max(0, played - wins - 2);
    const draws = Math.max(0, played - wins - losses);
    const winRate = played > 0 ? Math.round((wins / played) * 100) : 0;
    const sameTeam = mockPlayers.filter((p) => p.team === player.team);
    const avgTeamScore = Math.round(
      sameTeam.reduce((acc, p) => acc + (p.metrics.matches > 0 ? p.metrics.runs / p.metrics.matches : 0), 0)
    );
    const runRate = Number((4.6 + winRate / 80).toFixed(1));
    const teamEconomy = Number((sameTeam.reduce((acc, p) => acc + (p.metrics.economy || 0), 0) / sameTeam.length).toFixed(1));
    const wicketsPerMatch = Number(
      (
        sameTeam.reduce((acc, p) => acc + (p.metrics.wickets || 0), 0) /
        Math.max(1, sameTeam.reduce((acc, p) => acc + p.metrics.matches, 0))
      ).toFixed(2)
    );
    const last5Results: Array<"W" | "L" | "D"> = ["W", "L", "W", "D", "W"];
    const boundaryPct = 42;
    const dotBallPct = 36;
    const bowlingStrikeRate = 17.8;
    const catches = Math.round(played * 3.1);
    const stumpings = Math.max(1, Math.round(played * 0.4));
    const runOuts = Math.max(1, Math.round(played * 0.8));
    const momentum: "up" | "steady" | "down" = winRate >= 55 ? "up" : winRate >= 45 ? "steady" : "down";

    return {
      matchesPlayed: played,
      wins,
      losses,
      draws,
      winRate,
      avgTeamScore,
      runRate,
      boundaryPct,
      dotBallPct,
      teamEconomy,
      bowlingStrikeRate,
      wicketsPerMatch,
      catches,
      stumpings,
      runOuts,
      last5Results,
      momentum,
    };
  }, [player.team]);

  const teamMembers = useMemo(() => {
    const sameTeam = mockPlayers.filter((p) => p.team === player.team);
    if (sameTeam.length === 0) return [];

    // Keep ordering deterministic and repeat in sequence to guarantee at least 15 cards.
    const minCount = 15;
    const repeated = Array.from({ length: minCount }, (_, index) => {
      const member = sameTeam[index % sameTeam.length];
      return {
        player: member,
        roleCode: roleCodeFromPrimaryRole(member.primaryRole),
        rosterKey: `${member.id}-${Math.floor(index / sameTeam.length)}-${index}`,
      };
    });

    return repeated;
  }, [player.team]);

  const topInsights = useMemo(() => {
    const sameTeam = mockPlayers.filter((p) => p.team === player.team && p.id !== player.id);
    const topBatter = [...sameTeam].filter((p) => roleCodeFromPrimaryRole(p.primaryRole) === "BAT").sort((a, b) => b.metrics.runs - a.metrics.runs)[0];
    const topBowler = [...sameTeam].filter((p) => roleCodeFromPrimaryRole(p.primaryRole) === "BOWL").sort((a, b) => b.metrics.wickets - a.metrics.wickets)[0];
    const topAr = [...sameTeam].filter((p) => roleCodeFromPrimaryRole(p.primaryRole) === "AR").sort((a, b) => (b.metrics.runs + b.metrics.wickets * 20) - (a.metrics.runs + a.metrics.wickets * 20))[0];
    const topWk = [...sameTeam].filter((p) => roleCodeFromPrimaryRole(p.primaryRole) === "WK").sort((a, b) => b.ratings.consistency - a.ratings.consistency)[0];
    return { topBatter, topBowler, topAr, topWk };
  }, [player.id, player.team]);

  const matchPlan = useMemo(() => {
    if (!activeMatch?.opposition) return null;
    const opp = activeMatch.opposition;
    const focus: string[] = [];

    if (player.primaryRole === "Batter" || player.primaryRole === "All-rounder" || player.primaryRole === "Wicket Keeper") {
      focus.push("Win the first 12 balls: play straight, take singles early, avoid low-percentage drives.");
      if (opp.topBowler) focus.push(`Plan for ${opp.topBowler}: show a still head, score in the V, respect the good-length spell.`);
      focus.push("Convert starts: after 30+, switch to boundary options only on your strongest zones.");
    } else {
      focus.push("Hit a hard length early: take away easy singles and force cross-bat shots.");
      if (opp.topBatter) focus.push(`To ${opp.topBatter}: change pace and field for the drive; test patience with dots.`);
      focus.push("Win your phase: aim for 12–18 dot balls in your first 3 overs.");
    }

    const avoid =
      player.primaryRole === "Batter" || player.primaryRole === "All-rounder" || player.primaryRole === "Wicket Keeper"
        ? "Avoid 'ego shots' early — take the easy single instead of forcing the cover drive."
        : "Avoid predictable lengths — mix fuller one ball each over to keep batters guessing.";

    return { focus, avoid };
  }, [activeMatch?.opposition, player.primaryRole]);

  return (
    <div className="space-y-12">
      {/* Personal dashboard (first) */}
      <section className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Bento tile: Player card */}
          <div className="lg:col-span-4">
            <PlayerFifaCard player={player} />
          </div>

          {/* Bento tile: Season stats */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-6">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-5">
                My season stats
              </p>
              <PlayerMetricsGrid metrics={player.metrics} />

              <div className="mt-6">
                <SeasonFormTrend values={player.lastFiveInnings ?? [0, 0, 0, 0, 0]} />
              </div>
            </div>
          </div>

          {/* Bento tile: AI preview + Ask AI (merged) */}
          <div className="lg:col-span-12 p-6 rounded-lg bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20 border border-indigo-200 dark:border-indigo-800 space-y-5">
            {/* AI preview (connected coaching context) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-lg border border-indigo-200/70 dark:border-indigo-800/60 bg-white/70 dark:bg-slate-900/30 space-y-3">
                <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-200 uppercase tracking-wide">
                  What's working
                </p>
                <p className="text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                  You're getting starts consistently — keep your first-12-balls plan simple and repeatable.
                </p>
              </div>
              <div className="p-5 rounded-lg border border-indigo-200/70 dark:border-indigo-800/60 bg-white/70 dark:bg-slate-900/30 space-y-3">
                <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-200 uppercase tracking-wide">
                  Improve next match
                </p>
                <p className="text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                  Convert 30+ into impact: pick one boundary option and delay risky shots until you're set.
                </p>
              </div>
              <div className="p-5 rounded-lg border border-indigo-200/70 dark:border-indigo-800/60 bg-white/70 dark:bg-slate-900/30 space-y-3">
                <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-200 uppercase tracking-wide">
                  One drill this week
                </p>
                <p className="text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                  10 mins: strike-rotation reps (soft hands + call early) to reduce dot-ball pressure.
                </p>
              </div>
            </div>

            {/* Ask AI about me */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">Ask AI about me</p>
                <p className="text-sm text-indigo-900/80 dark:text-indigo-200/80 leading-relaxed">
                  Get advice on your form, weaknesses, and what to focus on next.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAiPrefillQuestion(null);
                  setAiFocusOppositionPlayerId(null);
                  setSelectedOppositionPlayerKey(null);
                  setSelectedOppositionRosterPlayerId(null);
                  setActiveMatchId(nextMatch?.id ?? null);
                }}
                className="px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition-colors whitespace-nowrap"
              >
                Ask AI
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {["What should I improve next match?", "Analyze my last 5 innings", "How do I handle pace early?"].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setAiPrefillQuestion(q);
                    setAiFocusOppositionPlayerId(null);
                    setSelectedOppositionPlayerKey(null);
                    setSelectedOppositionRosterPlayerId(null);
                    setActiveMatchId(nextMatch?.id ?? null);
                  }}
                  className="px-3 py-2 rounded-full text-xs font-semibold bg-white/70 dark:bg-slate-900/50 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 hover:bg-white dark:hover:bg-slate-900 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Next match + fixtures (second) */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50 tracking-tight">Next Matches</h2>
            <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400 max-w-2xl">
              Review the next three fixtures, set availability, and expand any card for opposition insights.
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {lastSavedAt ? `Saved` : " "}
          </div>
        </div>
        <div className="space-y-4">
          {primaryFixtures.map((match) => {
            const opponent = getOpponentName(match, homeTeamName);
            const userAvailability = availabilityState[match.id] || "UNKNOWN";
            const isHome = match.homeTeam === homeTeamName;
            const isNext = nextMatch?.id === match.id;
            const hasOpposition = match.opposition?.players?.length;
            const topBatters = getTopBatters(match).slice(0, 3);
            const topBowlers = getTopBowlers(match).slice(0, 3);

            return (
              <div key={`fixture-item-${match.id}`} className={expandedFixtureIds[match.id] ? "space-y-0" : "space-y-2.5"}>
                <div
                  className={[
                    "border transition-colors bg-white dark:bg-slate-900",
                    expandedFixtureIds[match.id]
                      ? "rounded-t-xl rounded-b-none border-emerald-300 dark:border-emerald-700 shadow-sm"
                      : "rounded-xl border-slate-200 dark:border-slate-700",
                  ].join(" ")}
                >
                  <div className="p-4 sm:p-5 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedFixtureIds((prev) => ({
                          ...prev,
                          [match.id]: !prev[match.id],
                        }))
                      }
                      aria-expanded={!!expandedFixtureIds[match.id]}
                      aria-controls={`fixture-detail-${match.id}`}
                      className="w-full text-left rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70"
                    >
                      <p className="text-[15px] sm:text-base font-semibold leading-snug text-slate-900 dark:text-slate-50">
                        {match.homeTeam.replace(" 1st XI", "").replace("Ealing CC ", "")} vs{" "}
                        {match.awayTeam.replace(" 1st XI", "").replace("Ealing CC ", "")}
                      </p>
                      <div className="mt-2.5 space-y-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-slate-100/95 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 tabular-nums">
                            {formatDate(match.date)}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-slate-100/95 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 tabular-nums">
                            {formatTime(match.time)}
                          </span>
                        </div>
                        <div>
                          <span className="inline-flex max-w-full px-2.5 py-1 rounded-full bg-slate-100/95 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 break-words">
                            {match.venue}
                          </span>
                        </div>
                      </div>
                      <span className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300 min-h-[36px]">
                        {expandedFixtureIds[match.id] ? "Hide details" : "Tap to see top batters, bowlers & match details"}
                        <svg
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          aria-hidden="true"
                          className={[
                            "h-3.5 w-3.5 transition-transform duration-200",
                            expandedFixtureIds[match.id] ? "rotate-90" : "rotate-0",
                          ].join(" ")}
                        >
                          <path
                            fillRule="evenodd"
                            d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </span>
                    </button>
                    <div
                      className="sm:ml-auto sm:pr-3 md:pr-4"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between gap-3 sm:block">
                        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tracking-wide sm:mb-2 text-left sm:text-right">
                          Set your availability
                        </p>
                        <AvailabilityHeaderToggle
                          matchId={match.id}
                          value={userAvailability}
                          onChange={(next) => setAvailability(match.id, next)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {expandedFixtureIds[match.id] && (
              <div
                id={`fixture-detail-${match.id}`}
                className={[
                  "rounded-b-2xl rounded-t-none border transition-all duration-300 overflow-hidden -mt-px",
                  "bg-gradient-to-br from-white via-slate-50/80 to-emerald-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/20",
                  isNext
                    ? "border-emerald-300/90 dark:border-emerald-700 shadow-xl ring-1 ring-emerald-300/40 dark:ring-emerald-900/60"
                    : "border-slate-200 dark:border-slate-700 hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-600",
                ].join(" ")}
              >
                <div className="p-5 space-y-4">

                  {/* Opposition */}
                  {hasOpposition ? (
                    <div className="bg-white/75 dark:bg-slate-900/35 rounded-xl p-4 space-y-4 border border-slate-200/90 dark:border-slate-700">
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                        Opposition
                      </p>

                      {/* Recent form (first) */}
                      {match.opposition?.recentForm && (
                        <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/80 dark:bg-slate-900/40 space-y-3">
                          {(() => {
                            const recent = getRecentFormSummary(match.opposition.recentForm);
                            const profile = getOppositionProfile(match);
                            return (
                              <>
                                <div className="flex items-center justify-between gap-3">
                                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                                    Recent form (last 5)
                                  </p>
                                </div>
                                <div className="rounded-md border border-slate-200 dark:border-slate-600 bg-white/80 dark:bg-slate-900/40 p-3 space-y-3">
                                  <div className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-2.5">
                                    <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                                      {recent.tokens.map((token, index) => {
                                        const tokenClasses =
                                          token === "W"
                                            ? "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/35 dark:text-emerald-200 dark:border-emerald-800"
                                            : token === "L"
                                              ? "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/35 dark:text-rose-200 dark:border-rose-800"
                                              : "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-800";
                                        return (
                                          <div key={`${token}-${index}`} className="inline-flex items-center gap-2">
                                            <span
                                              className={`h-8 w-8 inline-flex items-center justify-center rounded-md border text-xs font-bold ${tokenClasses}`}
                                            >
                                              {token}
                                            </span>
                                            {index < recent.tokens.length - 1 && (
                                              <span className="h-px w-2.5 bg-slate-300 dark:bg-slate-600" />
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                  <div className="rounded-md border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/80 dark:bg-indigo-950/25 p-3 space-y-1.5">
                                    <p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">AI Insight</p>
                                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{recent.breakdownInference}</p>
                                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                                      Last 5 summary: {recent.wins}W · {recent.losses}L · {recent.draws}D. Use the first 4-6 overs to test pressure tolerance before committing fully aggressive fields.
                                    </p>
                                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                                      Opposition profile: batting strength {profile.battingStrength}%, bowling strength {profile.bowlingStrength}%, pressure index {profile.fieldingPressure}%.
                                    </p>
                                  </div>
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      )}

                      {/* Top performers snapshot */}
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                            Top performers (last 5 matches)
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="space-y-2">
                            {topBatters.map((p) => (
                              <div
                                key={p.id}
                                className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/30"
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <div className="h-9 w-9 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                    {getInitials(p.name)}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                                      <span
                                        className={[
                                          "text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap",
                                          roleBadgeClasses(p.role),
                                        ].join(" ")}
                                      >
                                        {formatOppositionRole(p.role)}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                                      {(typeof p.stats?.runs === "number" ? `${p.stats.runs} runs` : "—") +
                                        " • " +
                                        (typeof p.stats?.average === "number" ? `Avg ${p.stats.average}` : "Avg —")}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="space-y-2">
                            {topBowlers.map((p) => (
                              <div
                                key={p.id}
                                className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/30"
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <div className="h-9 w-9 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                    {getInitials(p.name)}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                                      <span
                                        className={[
                                          "text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap",
                                          roleBadgeClasses(p.role),
                                        ].join(" ")}
                                      >
                                        {formatOppositionRole(p.role)}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                                      {(typeof p.stats?.wickets === "number" ? `${p.stats.wickets} wkts` : "—") +
                                        " • " +
                                        (typeof p.stats?.economy === "number" ? `Econ ${p.stats.economy}` : "Econ —")}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Ask AI (in-card) */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/25 dark:via-violet-950/20 dark:to-purple-950/25 border border-indigo-200 dark:border-indigo-800 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">Ask AI about this opponent</p>
                        <p className="text-xs text-indigo-900/80 dark:text-indigo-200/80 leading-relaxed">
                          Get a simple plan for batting, bowling, and field settings.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAiPrefillQuestion(null);
                          setActiveMatchId(match.id);
                        }}
                        className="px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 active:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors whitespace-nowrap"
                      >
                        Ask AI
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {[
                        "How should I play their top bowler?",
                        "How do we get their top batter out early?",
                        "What should I focus on in warm-up?",
                        "Give me a simple 3-step match plan",
                      ].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => {
                            setAiPrefillQuestion(q);
                            setActiveMatchId(match.id);
                            if (q.includes("top bowler")) {
                              const p = getTopBowlers(match)[0] ?? null;
                              if (p) {
                                setAiFocusOppositionPlayerId(p.id);
                                setSelectedOppositionRosterPlayerId(p.id);
                                setSelectedOppositionPlayerKey(null);
                              }
                            } else if (q.includes("top batter")) {
                              const p = getTopBatters(match)[0] ?? null;
                              if (p) {
                                setAiFocusOppositionPlayerId(p.id);
                                setSelectedOppositionRosterPlayerId(p.id);
                                setSelectedOppositionPlayerKey(null);
                              }
                            } else {
                              setAiFocusOppositionPlayerId(null);
                              setSelectedOppositionPlayerKey(null);
                              setSelectedOppositionRosterPlayerId(null);
                            }
                          }}
                          className="px-3 py-2 rounded-full text-xs font-semibold bg-white/70 dark:bg-slate-900/50 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 hover:bg-white dark:hover:bg-slate-900 active:bg-indigo-100 dark:active:bg-indigo-900/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                        >
                          {q}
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

        {false && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowMoreFixtures((v) => !v)}
              className="w-full px-4 py-3 rounded-lg text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              aria-expanded={showMoreFixtures}
            >
              {showMoreFixtures ? "Hide other matches" : "Show other matches"}
            </button>
            {showMoreFixtures && (
              <div className="mt-4 space-y-4">
                {moreFixtures.map((match) => {
                  const opponent = getOpponentName(match, homeTeamName);
                  const userAvailability = availabilityState[match.id] || "UNKNOWN";
                  const isHome = match.homeTeam === homeTeamName;
                  const hasOpposition = match.opposition?.players?.length;
                  const topBatters = getTopBatters(match).slice(0, 3);
                  const topBowlers = getTopBowlers(match).slice(0, 3);
                  const showAll = showAllOpponentsByMatch[match.id] ?? false;
                  const roster = getOppositionRoster(match);
                  const shownIds = new Set<string>([
                    ...topBatters.map((p) => p.id),
                    ...topBowlers.map((p) => p.id),
                  ]);
                  const remaining = roster.filter((p) => !shownIds.has(p.id));

                  return (
                    <div
                      key={match.id}
                      className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-white via-slate-50/80 to-emerald-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/15 hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-300 overflow-hidden"
                    >
                      <div className="p-5 space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold leading-tight text-slate-900 dark:text-slate-50 text-base">
                                {match.homeTeam.replace(" 1st XI", "").replace("Ealing CC ", "")} vs{" "}
                                {match.awayTeam.replace(" 1st XI", "").replace("Ealing CC ", "")}
                              </p>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                              <span className="px-2 py-1 rounded-full whitespace-nowrap bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 leading-tight">
                                {formatDate(match.date)}
                              </span>
                              <span className="px-2 py-1 rounded-full whitespace-nowrap bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 leading-tight">
                                {formatTime(match.time)}
                              </span>
                              <span className="w-full sm:w-auto px-2 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 leading-tight">
                                {match.venue}
                              </span>
                            </div>
                          </div>
                          <div className="w-full sm:w-auto sm:flex-shrink-0">
                            <div className="flex flex-col items-start gap-2 sm:items-end sm:max-w-[220px]">
                              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Set your availability</p>
                              <AvailabilityHeaderToggle
                                matchId={match.id}
                                value={userAvailability}
                                onChange={(next) => setAvailability(match.id, next)}
                              />
                              <p className="text-[11px] text-left sm:text-right text-slate-500 dark:text-slate-400 leading-relaxed">
                                Attendance only — captain selects the XI separately.
                              </p>
                            </div>
                          </div>
                        </div>

                        {hasOpposition ? (
                          <div className="bg-white/75 dark:bg-slate-900/35 rounded-xl p-4 space-y-4 border border-slate-200/90 dark:border-slate-700">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                              Opposition
                            </p>

                            {/* Recent form (first) */}
                            {match.opposition?.recentForm && (
                              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/80 dark:bg-slate-900/40 space-y-3">
                                {(() => {
                                  const recent = getRecentFormSummary(match.opposition.recentForm);
                                  const profile = getOppositionProfile(match);
                                  return (
                                    <>
                                      <div className="flex items-center justify-between gap-3">
                                        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                                          Recent form (last 5)
                                        </p>
                                      </div>
                                      <div className="rounded-md border border-slate-200 dark:border-slate-600 bg-white/80 dark:bg-slate-900/40 p-3 space-y-3">
                                          <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                                            Last 5 outcomes
                                          </p>
                                          <div className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-2.5">
                                            <div className="flex items-center justify-between gap-1.5">
                                              {recent.tokens.map((token, index) => {
                                                const tokenClasses =
                                                  token === "W"
                                                    ? "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/35 dark:text-emerald-200 dark:border-emerald-800"
                                                    : token === "L"
                                                      ? "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/35 dark:text-rose-200 dark:border-rose-800"
                                                      : "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-800";
                                                return (
                                                  <div key={`${token}-${index}`} className="flex items-center gap-1.5 flex-1 min-w-0">
                                                    <span
                                                      className={`h-8 w-8 inline-flex items-center justify-center rounded-md border text-xs font-bold ${tokenClasses}`}
                                                    >
                                                      {token}
                                                    </span>
                                                    {index < recent.tokens.length - 1 && (
                                                      <span className="h-px flex-1 bg-slate-300 dark:bg-slate-600" />
                                                    )}
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          </div>
                                          <div className="rounded-md border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/80 dark:bg-indigo-950/25 p-3 space-y-1.5">
                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">AI Insight</p>
                                            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{recent.breakdownInference}</p>
                                          </div>
                                      </div>
                                    </>
                                  );
                                })()}
                              </div>
                            )}

                            {/* Top performers */}
                            <div className="space-y-3">
                              <div className="space-y-1">
                                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                                  Top performer
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  Tap a player to analyse
                                </p>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-2">
                                  {topBatters.map((p) => (
                                    <button
                                      key={p.id}
                                      type="button"
                                      onClick={() => {
                                        const oppositionContext = getOpponentName(match, homeTeamName)
                                          .replace(" 1st XI", "")
                                          .replace("Ealing CC ", "");
                                        const prefillQuestion = `What is the best plan against ${p.name}?`;
                                        router.push(
                                          `/ai/analyst?mode=opponentPlayer&context=${encodeURIComponent(
                                            oppositionContext
                                          )}&player=${encodeURIComponent(p.name)}&prefill=${encodeURIComponent(prefillQuestion)}`
                                        );
                                      }}
                                      className={[
                                        "group w-full text-left p-3 rounded-lg border transition-colors",
                                        "border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/30",
                                        "hover:bg-white dark:hover:bg-slate-900/50",
                                        "active:bg-slate-100 dark:active:bg-slate-800 active:border-slate-300 dark:active:border-slate-500",
                                        "focus:outline-none focus:ring-2 focus:ring-indigo-500",
                                      ].join(" ")}
                                    >
                                      <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-3 min-w-0">
                                          <div className="h-9 w-9 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                            {getInitials(p.name)}
                                          </div>
                                          <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                              <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                                              <span
                                                className={[
                                                  "text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap",
                                                  roleBadgeClasses(p.role),
                                                ].join(" ")}
                                              >
                                                {formatOppositionRole(p.role)}
                                              </span>
                                            </div>
                                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                                              {(typeof p.stats?.runs === "number" ? `${p.stats.runs} runs` : "—") +
                                                " • " +
                                                (typeof p.stats?.average === "number" ? `Avg ${p.stats.average}` : "Avg —")}
                                            </p>
                                          </div>
                                        </div>
                                        <svg
                                          viewBox="0 0 20 20"
                                          fill="currentColor"
                                          aria-hidden="true"
                                          className="h-4 w-4 flex-shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-slate-500 dark:group-hover:text-slate-400"
                                        >
                                          <path
                                            fillRule="evenodd"
                                            d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z"
                                            clipRule="evenodd"
                                          />
                                        </svg>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                                <div className="space-y-2">
                                  {topBowlers.map((p) => (
                                    <button
                                      key={p.id}
                                      type="button"
                                      onClick={() => {
                                        const oppositionContext = getOpponentName(match, homeTeamName)
                                          .replace(" 1st XI", "")
                                          .replace("Ealing CC ", "");
                                        const prefillQuestion = `What is the best plan against ${p.name}?`;
                                        router.push(
                                          `/ai/analyst?mode=opponentPlayer&context=${encodeURIComponent(
                                            oppositionContext
                                          )}&player=${encodeURIComponent(p.name)}&prefill=${encodeURIComponent(prefillQuestion)}`
                                        );
                                      }}
                                      className={[
                                        "group w-full text-left p-3 rounded-lg border transition-colors",
                                        "border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/30",
                                        "hover:bg-white dark:hover:bg-slate-900/50",
                                        "active:bg-slate-100 dark:active:bg-slate-800 active:border-slate-300 dark:active:border-slate-500",
                                        "focus:outline-none focus:ring-2 focus:ring-indigo-500",
                                      ].join(" ")}
                                    >
                                      <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-3 min-w-0">
                                          <div className="h-9 w-9 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                            {getInitials(p.name)}
                                          </div>
                                          <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                              <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                                              <span
                                                className={[
                                                  "text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap",
                                                  roleBadgeClasses(p.role),
                                                ].join(" ")}
                                              >
                                                {formatOppositionRole(p.role)}
                                              </span>
                                            </div>
                                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                                              {(typeof p.stats?.wickets === "number" ? `${p.stats.wickets} wkts` : "—") +
                                                " • " +
                                                (typeof p.stats?.economy === "number" ? `Econ ${p.stats.economy}` : "Econ —")}
                                            </p>
                                          </div>
                                        </div>
                                        <svg
                                          viewBox="0 0 20 20"
                                          fill="currentColor"
                                          aria-hidden="true"
                                          className="h-4 w-4 flex-shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-slate-500 dark:group-hover:text-slate-400"
                                        >
                                          <path
                                            fillRule="evenodd"
                                            d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z"
                                            clipRule="evenodd"
                                          />
                                        </svg>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {remaining.length > 0 && (
                              <div className="pt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowAllOpponentsByMatch((prev) => ({ ...prev, [match.id]: !(prev[match.id] ?? false) }))
                                  }
                                  className="w-full px-4 py-3 rounded-lg text-sm font-semibold border border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/40 text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-900 transition-colors"
                                  aria-expanded={showAll}
                                >
                                  {showAll ? "Hide other players" : `Show all players (${remaining.length})`}
                                </button>
                                {showAll && (
                                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    {remaining.map((p) => (
                                      <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => {
                                        const oppositionContext = getOpponentName(match, homeTeamName)
                                          .replace(" 1st XI", "")
                                          .replace("Ealing CC ", "");
                                        const prefillQuestion = `What is the best plan against ${p.name}?`;
                                        router.push(
                                          `/ai/analyst?mode=opponentPlayer&context=${encodeURIComponent(
                                            oppositionContext
                                          )}&player=${encodeURIComponent(p.name)}&prefill=${encodeURIComponent(prefillQuestion)}`
                                        );
                                        }}
                                        className={[
                                          "group w-full text-left p-3 rounded-lg border transition-colors",
                                          "border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-900/30",
                                          "hover:bg-white dark:hover:bg-slate-900/50",
                                          "active:bg-slate-100 dark:active:bg-slate-800 active:border-slate-300 dark:active:border-slate-500",
                                          "focus:outline-none focus:ring-2 focus:ring-indigo-500",
                                        ].join(" ")}
                                      >
                                        <div className="flex items-start justify-between gap-3">
                                          <div className="flex items-start gap-3 min-w-0">
                                            <div className="h-9 w-9 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                              {getInitials(p.name)}
                                            </div>
                                            <div className="min-w-0">
                                              <div className="flex items-center gap-2">
                                                <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                                                <span
                                                  className={[
                                                    "text-[10px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap",
                                                    roleBadgeClasses(p.role),
                                                  ].join(" ")}
                                                >
                                                  {formatOppositionRole(p.role)}
                                                </span>
                                              </div>
                                              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                                                {getOpponentStatsLineForList(p) || "No stats yet"}
                                              </p>
                                            </div>
                                          </div>
                                          <svg
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                            aria-hidden="true"
                                            className="h-4 w-4 flex-shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-slate-500 dark:group-hover:text-slate-400"
                                          >
                                            <path
                                              fillRule="evenodd"
                                              d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24c.3.3.3.77 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z"
                                              clipRule="evenodd"
                                            />
                                          </svg>
                                        </div>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ) : null}

                        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/25 dark:via-violet-950/20 dark:to-purple-950/25 border border-indigo-200 dark:border-indigo-800 space-y-3">
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">Ask AI about this opponent</p>
                              <p className="text-xs text-indigo-900/80 dark:text-indigo-200/80 leading-relaxed">
                                Get a simple plan for batting, bowling, and field settings.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setAiPrefillQuestion(null);
                                setActiveMatchId(match.id);
                              }}
                              className="px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 active:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors whitespace-nowrap"
                            >
                              Ask AI
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2.5">
                            {[
                              "How should I play their top bowler?",
                              "How do we get their top batter out early?",
                              "What should I focus on in warm-up?",
                              "Give me a simple 3-step match plan",
                            ].map((q) => (
                              <button
                                key={q}
                                type="button"
                                onClick={() => {
                                  setAiPrefillQuestion(q);
                                  setActiveMatchId(match.id);
                                  if (q.includes("top bowler")) {
                                    const p = getTopBowlers(match)[0] ?? null;
                                    if (p) {
                                      setAiFocusOppositionPlayerId(p.id);
                                      setSelectedOppositionRosterPlayerId(p.id);
                                      setSelectedOppositionPlayerKey(null);
                                    }
                                  } else if (q.includes("top batter")) {
                                    const p = getTopBatters(match)[0] ?? null;
                                    if (p) {
                                      setAiFocusOppositionPlayerId(p.id);
                                      setSelectedOppositionRosterPlayerId(p.id);
                                      setSelectedOppositionPlayerKey(null);
                                    }
                                  } else {
                                    setAiFocusOppositionPlayerId(null);
                                    setSelectedOppositionPlayerKey(null);
                                    setSelectedOppositionRosterPlayerId(null);
                                  }
                                }}
                                className="px-3 py-2 rounded-full text-xs font-semibold bg-white/70 dark:bg-slate-900/50 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 hover:bg-white dark:hover:bg-slate-900 active:bg-indigo-100 dark:active:bg-indigo-900/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                              >
                                {q}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Our team performance + members (merged) */}
      <section className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-5 sm:p-6 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50 tracking-tight">Our Team Performance</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Track squad output, role balance, and match readiness at a glance.
            </p>
          </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-300 uppercase tracking-wide font-semibold">
              Matches
            </p>
            <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">{teamPerf.matchesPlayed}</p>
          </div>
          <div className="p-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-300 uppercase tracking-wide font-semibold">
              Win Rate
            </p>
            <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{teamPerf.winRate}%</p>
          </div>
          <div className="p-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-300 uppercase tracking-wide font-semibold">
              Avg Score
            </p>
            <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">{teamPerf.avgTeamScore}</p>
          </div>
          <div className="p-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-300 uppercase tracking-wide font-semibold">
              Team Economy
            </p>
            <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">{teamPerf.teamEconomy}</p>
          </div>
          <div className="p-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-300 uppercase tracking-wide font-semibold">
              Form (Last 5)
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-slate-50">{teamPerf.last5Results.join(" • ")}</p>
          </div>
        </div>

        <div className="pt-1 border-t border-slate-200 dark:border-slate-700 space-y-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 tracking-tight">Team Members</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Showing a full 15-player view using the current squad data.</p>
        </div>
        <div className="space-y-4">
          {teamMembers.length === 0 ? (
            <div className="p-6 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-700 dark:text-slate-300">No team members available yet.</p>
            </div>
          ) : (
            <div id="team-members-roster-grid" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {teamMembers.map((member) => {
                const p = member.player;
                const roleChip = member.roleCode;
                const statsLine =
                  roleChip === "BOWL"
                    ? `${p.metrics.wickets} wkts • Econ ${p.metrics.economy} • ${p.metrics.overs} overs`
                    : roleChip === "WK"
                      ? `${p.metrics.runs} runs • Avg ${p.metrics.average.toFixed(1)} • Dismissals est. ${Math.max(1, Math.round(p.ratings.consistency / 6))}`
                      : roleChip === "AR"
                        ? `${p.metrics.runs} runs • ${p.metrics.wickets} wkts • Econ ${p.metrics.economy}`
                        : `${p.metrics.runs} runs • Avg ${p.metrics.average.toFixed(1)} • SR ${p.metrics.strikeRate}`;

                return (
                  <div
                    key={member.rosterKey}
                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-xs font-bold">
                          {getInitials(p.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">{p.name}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] px-2 py-1 rounded-full font-semibold ${roleBadgeClassesByCode(roleChip)}`}>{roleChip}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{statsLine}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/30 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Top Contributors</p>
            <div className="space-y-2">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  Top Batter: {topInsights.topBatter?.name ?? "—"}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
                  {topInsights.topBatter?.metrics.runs ?? 0} runs •{" "}
                  {topInsights.topBatter?.metrics.average !== undefined ? topInsights.topBatter.metrics.average.toFixed(1) : "—"} avg
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  Top Bowler: {topInsights.topBowler?.name ?? "—"}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
                  {topInsights.topBowler?.metrics.wickets ?? 0} wkts •{" "}
                  {topInsights.topBowler?.metrics.economy !== undefined ? topInsights.topBowler.metrics.economy.toFixed(1) : "—"} econ
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  Top All-rounder: {topInsights.topAr?.name ?? "—"}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
                  {topInsights.topAr?.metrics.runs ?? 0} runs • {topInsights.topAr?.metrics.wickets ?? 0} wkts
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  Best Wicket Keeper: {topInsights.topWk?.name ?? "—"}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
                  {topInsights.topWk?.ratings.consistency !== undefined ? topInsights.topWk.ratings.consistency : "—"} consistency
                </p>
              </div>
            </div>
          </div>
          <div className="p-5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/20 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">Ask AI Team Insight</p>
            <p className="text-sm leading-relaxed text-indigo-900 dark:text-indigo-200">
              {teamPerf.momentum === "up"
                ? "Momentum is positive. Keep the same role clarity and avoid changing successful pairings too early."
                : teamPerf.momentum === "steady"
                  ? "Results are mixed. Small gains in dot-ball pressure and partnership rotation can convert close games."
                  : "Momentum is down. Prioritize simple plans by role and focus on first-6-over execution."}
            </p>
            <button
              type="button"
              onClick={() => {
                setAiPrefillQuestion("Which teammate combinations should we use next match?");
                setActiveMatchId(nextMatch?.id ?? null);
              }}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
            >
              Ask AI About Team
            </button>
          </div>
        </div>
        </div>
      </section>

      <div className="pb-6" />

      {/* Ask AI drawer */}
      {activeMatch && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            onClick={() => {
              setAiPrefillQuestion(null);
              setActiveMatchId(null);
            }}
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Close Ask AI panel"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="absolute right-0 top-0 h-full w-full sm:w-[560px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-xl overflow-y-auto"
          >
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 space-y-2">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Ask AI</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select the match, then ask for a simple plan, risk check, or phase-by-phase guidance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAiPrefillQuestion(null);
                  setActiveMatchId(null);
                }}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>

            <div className="p-5 space-y-3">
              <section className="space-y-3">
                <ChatPanel
                  contextLabel={
                    activeMatch.opposition?.name
                      ? aiFocusRosterPlayer
                        ? `${activeMatch.opposition.name.replace(" 1st XI", "")} • ${aiFocusRosterPlayer.name}`
                        : selectedOppositionPlayerKey === "topBatter" && activeMatch.opposition.topBatter
                          ? `${activeMatch.opposition.name.replace(" 1st XI", "")} • vs ${activeMatch.opposition.topBatter}`
                          : selectedOppositionPlayerKey === "topBowler" && activeMatch.opposition.topBowler
                            ? `${activeMatch.opposition.name.replace(" 1st XI", "")} • vs ${activeMatch.opposition.topBowler}`
                            : `Next up: ${activeMatch.opposition.name.replace(" 1st XI", "")}`
                      : "Match context"
                  }
                  selectedMatchId={activeMatch.id}
                  onSelectMatch={(matchId) => {
                    setActiveMatchId(matchId);
                    setSelectedOppositionPlayerKey(null);
                    setSelectedOppositionRosterPlayerId(null);
                    setAiFocusOppositionPlayerId(null);
                    setAiPrefillQuestion(null);
                  }}
                  matchOptions={askAiMatchOptions}
                  quickQuestions={[
                    "What should I improve this week based on my role?",
                    "Which teammate is in best form for next match?",
                    "Who is my best partner in batting/bowling?",
                    "Give me a simple 3-step plan for this match.",
                  ]}
                  prefillQuestion={aiPrefillQuestion}
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This is a preview using template responses. Real AI-powered analysis will replace these outputs.
                </p>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
