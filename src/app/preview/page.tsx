"use client";

import Link from "next/link";
import { PlayerDashboardContent } from "@/components/players/PlayerDashboardContent";

/**
 * Public preview of the authenticated player dashboard — same UI as /players/dashboard
 * (Player tab) so marketing CTAs and “How it works” point to one consistent experience.
 * Bottom veil + mobile CTA bar: progressive disclosure; dashboard stays scrollable (gradient is pointer-events-none).
 */
export default function PreviewPage() {
  return (
    <div className="w-full space-y-6 pb-28 md:pb-6">
      <div className="rounded-2xl border border-amber-200/90 dark:border-amber-800/80 bg-amber-50/90 dark:bg-amber-950/35 shadow-sm px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-sm text-amber-900 dark:text-amber-200 font-medium leading-snug">
          Preview dashboard with demo data. Claim your profile to see your own performance, fixtures, and progress.
        </p>
        <Link
          href="/auth/claim"
          className="shrink-0 inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
        >
          Claim your profile
        </Link>
      </div>

      <header className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">Your Performance</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Preview - same layout as your signed-in player experience (sample player).
        </p>
      </header>

      <div className="relative">
        <PlayerDashboardContent />

        {/* Soft gate: bottom fade + light frosted edge (non-blocking) */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[min(42vh,28rem)] min-h-[8rem] bg-gradient-to-t from-white via-white/90 to-transparent backdrop-blur-[2px] dark:from-slate-950 dark:via-slate-950/90 dark:to-transparent"
          aria-hidden
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-[12] flex justify-center px-4 md:bottom-10">
          <span className="inline-flex max-w-[min(100%,20rem)] items-center justify-center rounded-full border border-slate-200/90 dark:border-slate-600/80 bg-white/95 dark:bg-slate-900/95 px-3 py-1.5 text-center text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 shadow-sm">
            Preview only - claim to load your data
          </span>
        </div>
      </div>

      {/* Mobile / small screens: large tap targets for primary + secondary paths */}
      <div
        className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/95 px-3 pt-3 shadow-[0_-4px_24px_rgba(15,23,42,0.08)] backdrop-blur-sm dark:border-slate-700/80 dark:bg-slate-950/95 dark:shadow-black/30 md:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-stretch">
          <Link
            href="/auth/claim"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-lg bg-emerald-600 px-4 text-center text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Claim your profile
          </Link>
          <Link
            href="/auth/login"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-lg border-2 border-emerald-600 px-4 text-center text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 dark:border-emerald-500 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
          >
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
