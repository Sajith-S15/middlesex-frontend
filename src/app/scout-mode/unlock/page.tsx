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
  CheckIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  ArrowPathIcon,
  TableCellsIcon,
  SparklesIcon,
  FunnelIcon,
  BoltIcon,
} from "@heroicons/react/24/outline";

const INCLUDED_FEATURES = [
  "Full batter & bowler league tables",
  "Sort and filter by every stat column",
  "AI-powered player finder",
  "Season-by-season trend data",
  "Advanced division & role filters",
  "Player card deep dives",
];

const TRUST_SIGNALS = [
  { icon: ShieldCheckIcon, label: "Secure checkout" },
  { icon: ArrowPathIcon, label: "Cancel anytime" },
  { icon: LockClosedIcon, label: "Demo data shown" },
];

export default function ScoutModeUnlockPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAuthReady, enableScoutMode } = useAuth();
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    if (!isAuthReady) return;
    if (!isAuthenticated) {
      router.replace("/scout-mode/auth");
    } else if (user?.hasScoutMode) {
      router.replace("/scout-mode/dashboard");
    }
  }, [isAuthReady, isAuthenticated, user, router]);

  const seasons = useMemo(() => {
    const unique = Array.from(new Set(mockMatches.map((m: Match) => m.season)));
    return unique.sort((a, b) => Number(a) - Number(b));
  }, []);
  const currentSeason = seasons[seasons.length - 1] ?? "2025";

  const previewBatters = useMemo(() => {
    return mockPlayers
      .filter((p) => p.primaryRole === "Batter" || p.primaryRole === "All-rounder" || p.primaryRole === "Wicket Keeper")
      .slice(0, 8)
      .map((p) => ({
        id: p.id,
        name: p.name,
        role: p.primaryRole,
        availability: p.availability,
        runs: p.metrics.runs,
        avg: p.metrics.average,
        sr: p.metrics.strikeRate,
      }));
  }, []);

  const previewBowlers = useMemo(() => {
    return mockPlayers
      .filter((p) => p.primaryRole === "Bowler" || p.primaryRole === "All-rounder")
      .slice(0, 8)
      .map((p) => ({
        id: p.id,
        name: p.name,
        role: p.primaryRole,
        availability: p.availability,
        wkts: p.metrics.wickets,
        econ: p.metrics.economy,
        avg: p.metrics.average,
        sr: p.metrics.strikeRate,
      }));
  }, []);

  function handlePay() {
    setIsPaying(true);
    setTimeout(() => {
      enableScoutMode();
      router.push("/scout-mode/success");
    }, 1800);
  }

  if (!isAuthReady || !isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-12 py-4 sm:py-6">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 mb-4">
          <BoltIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
            Scout Mode
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          See Every Player, Find Anyone
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
          Unlock the full scouting toolkit. Browse complete league tables, filter by any metric, and let
          AI surface the players you need.
        </p>
      </div>

      {/* Main grid: Price card + Preview */}
      <div className="grid lg:grid-cols-[380px_1fr] gap-8 items-start">
        {/* Price card */}
        <div className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-b from-white to-emerald-50/50 dark:from-slate-800 dark:to-emerald-950/20 p-6 sm:p-8 shadow-lg shadow-emerald-900/5 dark:shadow-black/20 lg:sticky lg:top-24">
          <div className="mb-6">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Scout Mode
            </p>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-slate-100">
                XX.XX
              </span>
              <span className="text-base text-slate-500 dark:text-slate-400 font-medium">
                / season
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              Price TBD — placeholder for now
            </p>
          </div>

          <ul className="space-y-3 mb-8">
            {INCLUDED_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2.5">
                <CheckIcon className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                <span className="text-sm text-slate-700 dark:text-slate-300">{f}</span>
              </li>
            ))}
          </ul>

          <button
            onClick={handlePay}
            disabled={isPaying}
            className="w-full min-h-[52px] flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 text-white font-bold text-base hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-emerald-700/20"
          >
            {isPaying ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              "Pay & Unlock Scout Mode"
            )}
          </button>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
            {TRUST_SIGNALS.map((s) => (
              <div key={s.label} className="flex items-center gap-1.5">
                <s.icon className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[11px] text-slate-400 font-medium">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Table preview: fully blurred data */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <TableCellsIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Preview — Season {currentSeason}
            </p>
          </div>

          {/* Batters table */}
          <BlurredTable
            title="Batters"
            columns={["Player", "Role", "Availability", "Runs", "Avg", "SR"]}
            rows={previewBatters.map((b) => [
              b.name,
              b.role,
              b.availability,
              String(b.runs),
              b.avg.toFixed(1),
              b.sr.toFixed(1),
            ])}
          />

          {/* Bowlers table */}
          <BlurredTable
            title="Bowlers"
            columns={["Player", "Role", "Availability", "Wkts", "Econ", "Avg", "SR"]}
            rows={previewBowlers.map((b) => [
              b.name,
              b.role,
              b.availability,
              String(b.wkts),
              b.econ.toFixed(1),
              b.avg.toFixed(1),
              b.sr.toFixed(1),
            ])}
          />

          {/* AI finder teaser */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-3">
              <SparklesIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                AI Player Finder
              </h3>
            </div>
            <div className="h-10 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center px-4">
              <span className="text-sm text-slate-400 dark:text-slate-500 select-none">
                &quot;Show me the best pace bowlers available this season...&quot;
              </span>
            </div>
            <div className="absolute inset-0 bg-white/60 dark:bg-slate-800/60 backdrop-blur-[2px] flex items-center justify-center">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/80 dark:bg-white/10">
                <LockClosedIcon className="w-4 h-4 text-white" />
                <span className="text-xs font-semibold text-white">Unlock to use</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/"
          className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
        >
          &larr; Back to home
        </Link>
      </div>
    </div>
  );
}

function BlurredTable({
  title,
  columns,
  rows,
}: {
  title: string;
  columns: string[];
  rows: string[][];
}) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden shadow-sm">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        <span className="text-xs text-slate-400 font-medium">{rows.length} prospects</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700">
              {columns.map((col, i) => (
                <th
                  key={col}
                  className={`px-4 py-2.5 text-xs uppercase tracking-wide font-semibold text-slate-600 dark:text-slate-300 ${
                    i === 0 ? "text-left" : "text-right"
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr
                key={ri}
                className="border-t border-slate-100 dark:border-slate-700/60"
              >
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`px-4 py-2.5 select-none ${ci === 0 ? "text-left" : "text-right"}`}
                    style={{ filter: "blur(6px)", WebkitFilter: "blur(6px)" }}
                  >
                    <span className="text-slate-600 dark:text-slate-300 text-sm">
                      {cell}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700 text-center">
        <div className="flex items-center justify-center gap-2">
          <LockClosedIcon className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Pay to reveal full data
          </span>
        </div>
      </div>
    </div>
  );
}
