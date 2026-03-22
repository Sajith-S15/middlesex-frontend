"use client";

import { useAuth } from "@/contexts/AuthContext";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { PageHeader } from "@/components/common/PageHeader";

function ProfileContent() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <PageHeader
          title="Profile & Settings"
          subtitle="See your cricket identity, roles, and plan in one personal home."
        />

        <div className="space-y-6">
          <section className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">Account</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Name</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">{user.name}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Email</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 break-all">{user.email}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Plan</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">{user.plan}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Team</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">{user.teamId}</dd>
              </div>
            </dl>
          </section>

          <section className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">Roles</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">
              You can wear more than one hat. Your active role controls what you see right now.
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Active role</dt>
                <dd className="font-semibold text-emerald-700 dark:text-emerald-300">{user.activeRole}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">All roles</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {user.roles.join(", ")}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Use the role switcher at the top to change the role you are currently using.
            </p>
          </section>

          <section className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">Cricket DNA</h2>
            {user.hasCompletedCricketDNA ? (
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-4 text-sm">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Batting style</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {user.battingStyle ?? "Not set"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Bowling</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {user.bowlingType ?? "None"}{" "}
                    {user.bowlingSubType ? `· ${user.bowlingSubType}` : null}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Primary role</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {user.primaryRole ?? "Not set"}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                You have not completed your Cricket DNA yet. Once you do, your batting, bowling, and role
                will appear here.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <ProfileContent />
    </RequireAuth>
  );
}

