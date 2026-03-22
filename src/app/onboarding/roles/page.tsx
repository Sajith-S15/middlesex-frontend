// @ts-nocheck
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { ONBOARDING_ROLES, type UserRole } from "@/lib/types/user";

const ALL_ROLES = ONBOARDING_ROLES;

const ROLE_ICONS: Record<(typeof ONBOARDING_ROLES)[number], string> = {
  Player: "👤",
  Captain: "⚡",
};

const ROLE_DESCRIPTIONS: Record<(typeof ONBOARDING_ROLES)[number], string> = {
  Player: "Tracks your personal batting, bowling, and badges.",
  Captain: "Manage availability, validation, and your team dashboard.",
};

function RoleSelectionFallback() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center px-4">
      <p className="text-sm text-slate-600 dark:text-slate-400">Loading…</p>
    </div>
  );
}

function RoleSelectionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, setUser } = useAuth();
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      router.replace("/auth/login");
      return;
    }
    setSelectedRoles(user.roles.filter((r) => ALL_ROLES.includes(r)));
  }, [user, router]);

  if (!user) {
    return null;
  }

  function toggleRole(role: UserRole) {
    if (!user.roles.includes(role)) return;
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  }

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    const nextRoles = selectedRoles.length > 0 ? selectedRoles : [user.roles[0]];
    const nextActive =
      nextRoles.includes(user.activeRole) && user.activeRole ? user.activeRole : nextRoles[0];

    setUser({
      ...user,
      roles: nextRoles,
      activeRole: nextActive,
    });

    const from = searchParams.get("from") || "/";
    router.replace(from.startsWith("/") ? from : "/players/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center py-8 px-4 sm:px-6">
      <div className="w-full max-w-2xl mx-auto">
        {/* Header Section */}
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-slate-50 mb-3 leading-tight">
            Which hats do you wear?
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
            Tell us how you use cricket. This helps us show you the right tools and dashboards. You can select multiple roles.
          </p>
        </div>

        <form onSubmit={handleContinue} className="space-y-8">
          {/* Role Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ALL_ROLES.map((role) => {
              const allowed = user.roles.includes(role);
              const selected = selectedRoles.includes(role);
              
              return (
                <button
                  key={role}
                  type="button"
                  disabled={!allowed || isSubmitting}
                  onClick={() => toggleRole(role)}
                  aria-label={`${selected ? "Deselect" : "Select"} ${role} role`}
                  aria-pressed={selected}
                  className={`relative flex flex-col items-start px-6 py-5 rounded-xl border-2 text-left transition-all duration-200 transform ${
                    !allowed
                      ? "border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-600 bg-slate-50 dark:bg-slate-900/50 cursor-not-allowed opacity-60"
                      : selected
                      ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 shadow-lg shadow-emerald-100 dark:shadow-emerald-900/30 scale-105"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:border-emerald-500 hover:shadow-md hover:shadow-emerald-100 dark:hover:shadow-emerald-900/20 active:scale-95"
                  } ${!allowed ? "cursor-not-allowed" : "cursor-pointer"} focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950`}
                >
                  {/* Selection Indicator Checkmark */}
                  {selected && (
                    <div className="absolute top-3 right-3 w-6 h-6 bg-emerald-600 rounded-full flex items-center justify-center animate-in fade-in scale-100 duration-200">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}

                  {/* Role Icon (emoji for simplicity, can be SVG) */}
                  <span className="text-3xl mb-3">{ROLE_ICONS[role]}</span>

                  {/* Role Title */}
                  <span className="font-bold text-lg leading-snug">
                    {role}
                    {!allowed && <span className="text-xs font-semibold ml-1 block">(not available)</span>}
                  </span>

                  {/* Role Description */}
                  <span className={`text-sm mt-2 leading-relaxed ${
                    selected
                      ? "text-emerald-800 dark:text-emerald-200"
                      : "text-slate-500 dark:text-slate-400"
                  }`}>
                    {ROLE_DESCRIPTIONS[role]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Helper Text */}
          <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-blue-900 dark:text-blue-200">
              You can always switch your active role later using the role selector at the top of the app.
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 active:bg-emerald-800 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
          >
            {isSubmitting ? "Continuing..." : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function RoleSelectionPage() {
  return (
    <Suspense fallback={<RoleSelectionFallback />}>
      <RoleSelectionForm />
    </Suspense>
  );
}
