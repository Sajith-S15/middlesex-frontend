"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { searchPlayersByName } from "@/lib/mockDataClient";
import { PageHeader } from "@/components/common/PageHeader";
import { useAuth } from "@/contexts/AuthContext";
import type { Player } from "@/lib/types";
import type { AuthUser, UserRole } from "@/lib/types/user";
import {
  BuildingOffice2Icon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

type Step = "search" | "results" | "security";

const recoveryLinkBase =
  "group flex w-full items-center gap-3 rounded-xl border text-left transition-[border-color,box-shadow,background-color] duration-200 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 min-h-[52px] sm:min-h-[56px] px-4 py-3";

function StaffScoutRecoveryCard({ variant }: { variant: "full" | "compact" }) {
  const shell =
    variant === "full"
      ? "rounded-2xl shadow-lg shadow-slate-900/5 dark:shadow-black/30 ring-1 ring-slate-200/90 dark:ring-slate-600/60"
      : "rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-black/20 ring-1 ring-slate-200/90 dark:ring-slate-600/60";

  return (
    <aside
      className={`overflow-hidden bg-gradient-to-b from-slate-50/95 to-white dark:from-slate-900/80 dark:to-slate-950/95 ${shell}`}
      aria-labelledby="staff-scout-recovery-heading"
    >
      <div
        className="h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500"
        aria-hidden
      />
      <div className={variant === "full" ? "p-5 sm:p-6" : "p-4 sm:p-5"}>
        <div className="mb-4 sm:mb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700/90 dark:text-emerald-400/90">
            Different role
          </p>
          <h2
            id="staff-scout-recovery-heading"
            className="mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-50 sm:text-lg"
          >
            Club official or scout?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-prose">
            {variant === "full" ? (
              <>
                This flow only matches{" "}
                <span className="font-medium text-slate-800 dark:text-slate-200">players and captains</span> who appear in
                Middlesex league records. If you run the club or use Scout Mode, sign in below instead.
              </>
            ) : (
              <>
                This search lists{" "}
                <span className="font-medium text-slate-800 dark:text-slate-200">players in league records</span> only.
                Pick the sign-in that fits your role.
              </>
            )}
          </p>
        </div>

        <div
          className={`grid gap-3 ${variant === "full" ? "sm:grid-cols-2 sm:gap-4" : "grid-cols-1 sm:grid-cols-2"}`}
        >
          <Link
            href="/club-owner/auth"
            className={`${recoveryLinkBase} border-slate-200/90 bg-white/90 hover:border-emerald-300/80 hover:bg-emerald-50/50 dark:border-slate-600 dark:bg-slate-900/40 dark:hover:border-emerald-600/50 dark:hover:bg-emerald-950/30`}
            aria-label="Sign in as a club official or administrator"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100/90 text-emerald-700 ring-1 ring-emerald-200/60 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800/50">
              <BuildingOffice2Icon className="h-6 w-6" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                Club official
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                Dashboards &amp; club access
              </span>
            </span>
            <ChevronRightIcon
              className="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 motion-reduce:transform-none"
              aria-hidden
            />
          </Link>

          <Link
            href="/scout-mode/auth"
            className={`${recoveryLinkBase} border-slate-200/90 bg-white/90 hover:border-teal-300/80 hover:bg-teal-50/40 dark:border-slate-600 dark:bg-slate-900/40 dark:hover:border-teal-600/50 dark:hover:bg-teal-950/25`}
            aria-label="Sign in to Scout Mode for scouting and shortlists"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-100/90 text-teal-800 ring-1 ring-teal-200/60 dark:bg-teal-950/40 dark:text-teal-300 dark:ring-teal-800/50">
              <MagnifyingGlassIcon className="h-6 w-6" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                Scout Mode
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                Scouting &amp; AI shortlists
              </span>
            </span>
            <ChevronRightIcon
              className="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-teal-600 dark:group-hover:text-teal-400 motion-reduce:transform-none"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </aside>
  );
}

function authUserFromPlayer(player: Player): AuthUser {
  const baseRole: UserRole = "Player";
  return {
    id: "claimed-" + player.id,
    email: "",
    name: player.name,
    roles: [baseRole],
    activeRole: baseRole,
    playerId: player.id,
    teamId: "t1",
    plan: player.plan,
    hasCompletedCricketDNA: false,
    battingStyle: player.battingStyle,
    bowlingType: player.bowlingType,
    bowlingSubType: player.bowlingSubType,
    primaryRole: player.primaryRole,
  };
}

// Generate initials-based avatar color
function getAvatarColor(name: string): string {
  const colors = [
    "#3b82f6", // blue
    "#06b6d4", // cyan
    "#10b981", // emerald
    "#8b5cf6", // violet
    "#ec4899", // pink
    "#f59e0b", // amber
    "#ef4444", // red
    "#6366f1", // indigo
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

// Generate initials from name
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// Avatar component with fallback
function ProfileAvatar({ player }: { player: Player }) {
  const [imageError, setImageError] = useState(false);

  if (player.avatarUrl && !imageError) {
    return (
      <Image
        src={player.avatarUrl}
        alt={player.name}
        width={72}
        height={72}
        className="w-18 h-18 rounded-full object-cover flex-shrink-0"
        onError={() => setImageError(true)}
      />
    );
  }

  const bgColor = getAvatarColor(player.name);
  const initials = getInitials(player.name);

  return (
    <div
      className="w-18 h-18 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold text-xl"
      style={{ backgroundColor: bgColor }}
    >
      {initials}
    </div>
  );
}

export default function ClaimProfilePage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [step, setStep] = useState<Step>("search");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Player[]>([]);
  const [selected, setSelected] = useState<Player | null>(null);
  const [answer, setAnswer] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    
    setIsSearching(true);
    // Simulate search delay for better UX
    setTimeout(() => {
      const found = searchPlayersByName(query);
      setResults(found);
      setStep("results");
      setIsSearching(false);
    }, 300);
  }

  function handleClaim(player: Player) {
    setSelected(player);
    setStep("security");
  }

  function handleSecuritySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    
    setIsSubmitting(true);
    // Simulate verification delay
    setTimeout(() => {
      setUser(authUserFromPlayer(selected));
      router.push("/onboarding/cricket-dna");
    }, 500);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <PageHeader
          title="Claim Your Profile"
          subtitle="For players and captains listed in Middlesex league records: search, find yourself, and unlock your personalized dashboard."
        />

        {step === "search" && (
          <form
            onSubmit={handleSearch}
            className="relative z-20 isolate space-y-6 touch-manipulation"
          >
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950 p-4 flex items-start gap-3">
              <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-emerald-900 dark:text-emerald-200">
                <span className="font-semibold">Truth-first setup:</span> We search historical Middlesex scorecards first, so your profile stays accurate and duplicate-free.
              </p>
            </div>

            <div>
              <label htmlFor="claim-profile-name" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                What's your name?
              </label>
              <input
                id="claim-profile-name"
                name="fullName"
                type="text"
                inputMode="text"
                autoComplete="name"
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Jonathan Smith"
                className="touch-manipulation w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950 placeholder-slate-400 transition-all"
              />
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Type your full name and we'll search Middlesex records to find your profile.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSearching || !query.trim()}
              className="w-full py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 active:bg-emerald-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
            >
              {isSearching ? "Searching..." : "Search Records"}
            </button>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                <span className="font-medium">Try one of these examples:</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {["Jonathan Smith", "David Brown", "James Wilson"].map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setQuery(name);
                      const found = searchPlayersByName(name);
                      setResults(found);
                      setStep("results");
                    }}
                    className="touch-manipulation cursor-pointer px-3 py-1.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-5">
              <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                Not in the records yet?{" "}
                <Link href="/auth/register" className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold">
                  Create a new profile
                </Link>
              </p>
              <StaffScoutRecoveryCard variant="compact" />
            </div>
          </form>
        )}

        {step === "results" && (
          <div className="space-y-6">
            <div className={`rounded-lg border p-4 flex items-start gap-3 ${
              results.length > 0
                ? "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800"
                : "bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800"
            }`}>
              <svg className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                results.length > 0
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-amber-600 dark:text-amber-400"
              }`} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className={`text-sm ${
                results.length > 0
                  ? "text-blue-900 dark:text-blue-200"
                  : "text-amber-900 dark:text-amber-200"
              }`}>
                {results.length > 0
                  ? `We found ${results.length} profile${results.length !== 1 ? "s" : ""} matching "${query}". Select yours below to continue.`
                  : `No profiles found for "${query}". You can search with a different name or create a new profile instead.`}
              </p>
            </div>

            {results.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Select your profile:</h3>
                <ul className="grid grid-cols-1 gap-3">
                  {results.map((player) => (
                    <li
                      key={player.id}
                      className="group cursor-pointer"
                    >
                      <button
                        type="button"
                        onClick={() => handleClaim(player)}
                        className="w-full flex items-start gap-4 p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 hover:shadow-lg transition-all active:scale-95"
                      >
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                          <ProfileAvatar player={player} />
                        </div>

                        {/* Profile Info */}
                        <div className="flex-1 text-left min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-slate-100 text-lg">
                            {player.name}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                            {player.club} • <span className="font-medium">{player.primaryRole}</span> • Division {player.division}
                          </p>
                          {player.lastMatchScore !== undefined && (
                            <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                              Last match: {player.lastMatchScore} runs
                            </p>
                          )}
                        </div>

                        {/* Select Button */}
                        <div className="flex-shrink-0 ml-4">
                          <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  setStep("search");
                  setQuery("");
                  setResults([]);
                }}
                className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
              >
                Try Another Name
              </button>
              <Link
                href="/auth/register"
                className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold text-center hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
              >
                Create New Profile
              </Link>
            </div>

            {results.length === 0 && <StaffScoutRecoveryCard variant="full" />}
          </div>
        )}

        {step === "security" && selected && (
          <form onSubmit={handleSecuritySubmit} className="space-y-6">
            {/* Profile Confirmation Card */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 flex items-start gap-4">
              <ProfileAvatar player={selected} />
              <div className="flex-1">
                <p className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 tracking-wide mb-1">
                  You are claiming:
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {selected.name}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                  {selected.club} • {selected.primaryRole} • Division {selected.division}
                </p>
              </div>
            </div>

            {/* Security Check Alert */}
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950 p-4 flex items-start gap-3">
              <svg className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-amber-900 dark:text-amber-200">
                <span className="font-semibold">Security check:</span> To keep records accurate, answer one cricket question to verify this profile is yours.
              </p>
            </div>

            {/* Security Question */}
            <div>
              <label htmlFor="security" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                Who was your team's top wicket-taker last season?
              </label>
              <input
                id="security"
                type="text"
                required
                autoFocus
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Enter a player name"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950 placeholder-slate-400 transition-all"
              />
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                This helps us confirm your link to {selected.club}.
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !answer.trim()}
              className="w-full py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 active:bg-emerald-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
            >
              {isSubmitting ? "Verifying..." : "Verify and Claim Profile"}
            </button>

            {/* Back Button */}
            <button
              type="button"
              onClick={() => {
                setStep("results");
                setSelected(null);
                setAnswer("");
              }}
              className="w-full py-2.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium focus:outline-none"
            >
              Back to Search Results
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
