"use client";

import { PageHeader } from "@/components/common/PageHeader";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function AdminPage() {
  return (
    <RequireAuth allowedRoles={["Club Owner"]}>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <PageHeader
          title="Admin Control Centre"
          subtitle="Keep your club data clean, resolve conflicts faster, and monitor platform health."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
              Pending validations
            </p>
            <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">4</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Items currently waiting for review.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
              Conflict flags
            </p>
            <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">2</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Player-entered stats that do not match official scorecards.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
              Duplicate profiles
            </p>
            <p className="text-3xl font-bold text-red-600 dark:text-red-400">3</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Likely duplicates based on matching name and club.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <section className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Data Integrity
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
              Review uncertain records and decide what becomes part of your official club history.
            </p>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <li>• Review conflicts between player submissions and league scorecards.</li>
              <li>• Escalate tricky cases or mark them as resolved.</li>
              <li>• Nudge captains who have not cleared their validation queues.</li>
            </ul>
          </section>

          <section className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Profile Merging
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
              Clean up duplicate entries when players create new accounts instead of claiming existing
              profiles.
            </p>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <li>• See suggested duplicates based on name, club, and stats patterns.</li>
              <li>• Choose a primary profile and merge stats and achievements into it.</li>
              <li>• Keep a simple audit trail of what was merged and when.</li>
            </ul>
          </section>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Subscriptions & Plans
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
              Keep track of which clubs and players are on Basic, Player Pass, or Team Pro.
            </p>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <li>• Quickly see expiring Team Pro plans for the coming month.</li>
              <li>• Offer upgrades or trials to engaged clubs.</li>
              <li>• Manually fix billing issues when needed.</li>
            </ul>
          </section>

          <section className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Platform Health (Mock)
            </h2>
            <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <p>• 128 active players this month.</p>
              <p>• 14 captains actively using availability and validation tools.</p>
              <p>• 6 coaches viewing scout reports weekly.</p>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              In a future version, these numbers will come from real usage analytics.
            </p>
          </section>
        </div>
      </div>
    </RequireAuth>
  );
}

