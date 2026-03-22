"use client";

import Link from "next/link";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { PlayerDashboardContent } from "@/components/players/PlayerDashboardContent";
import { useAuth } from "@/contexts/AuthContext";

const subtitles: Record<string, string> = {
  Player: "See how you're doing as a player, and how your team is performing around you.",
  Captain: "See how your team performs under your captaincy and where your leadership makes a difference.",
  "Club Owner": "See how your club and its teams are doing across divisions.",
};

export default function PlayerDashboardPage() {
  const { user } = useAuth();
  const activeRole = user?.activeRole ?? "Player";

  return (
    <RequireAuth>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Your Performance</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {subtitles[activeRole] ?? subtitles.Player}
          </p>
        </div>

        {activeRole === "Player" && <PlayerDashboardContent />}

        {activeRole === "Captain" && (
          <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/50 bg-gradient-to-br from-emerald-50 via-emerald-50/60 to-white dark:from-emerald-950/30 dark:via-emerald-950/15 dark:to-slate-900/0 p-8 text-center space-y-4">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800 mb-2">
              <svg className="w-7 h-7 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 2 20 6v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4Z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              Your captaincy analytics have moved
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
              All your performance data, match prep tools, and AI coaching are now in one place inside Captain Hub.
            </p>
            <Link
              href="/captain/team-dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-emerald-600/20"
            >
              Open Captain Hub
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        )}

        {activeRole === "Club Owner" && (
          <section className="space-y-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
              Your club overview (demo summary)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                  Teams in club
                </p>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">4</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Across all divisions
                </p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                  Active players
                </p>
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">62</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Season to date (mock number)
                </p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                  Upcoming fixtures
                </p>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">9</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Next 14 days
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </RequireAuth>
  );
}
