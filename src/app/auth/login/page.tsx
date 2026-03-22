"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { useAuth } from "@/contexts/AuthContext";
import { PageHeader } from "@/components/common/PageHeader";

/** Text links: calm default, underline on hover — not competing with the primary button */
const textLinkClass =
  "font-medium text-emerald-800 dark:text-emerald-400/95 underline-offset-2 decoration-emerald-600/30 hover:decoration-emerald-600 hover:underline dark:decoration-emerald-500/40 dark:hover:decoration-emerald-400 focus-visible:outline focus-visible:ring-2 focus-visible:ring-emerald-500/45 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-800 rounded-sm";

const inputClass =
  "w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 shadow-sm transition-[box-shadow,border-color] dark:border-slate-600 dark:bg-slate-800/90 dark:text-slate-100 dark:placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/35";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    const user = login(email, password);
    if (!user) {
      setError(
        "We could not find an account for that email. Try jonathan@example.com (Player), david@example.com (Captain), james@example.com (Player), or admin@example.com (Club Owner)."
      );
      setIsSubmitting(false);
      return;
    }

    const from = searchParams.get("from") || "/";
    router.push(`/onboarding/cricket-dna?from=${encodeURIComponent(from)}`);
  }

  return (
    <div className="max-w-md mx-auto py-8 sm:py-12 px-4 sm:px-0">
      <div
        className="surface-card p-6 sm:p-8 shadow-md shadow-slate-900/[0.06] dark:shadow-black/50 ring-1 ring-slate-900/[0.04] dark:ring-white/[0.06] motion-safe:animate-fade-in"
      >
        <PageHeader
          className="mb-6"
          title="Welcome Back"
          subtitle="Pick up where you left off and continue your cricket journey."
        />

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div
              className="rounded-xl border border-red-200/90 bg-red-50 p-3.5 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/80 dark:text-red-100"
              role="alert"
            >
              {error}
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="e.g. jonathan@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="Any password works in this demo"
            />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              This demo accepts any password.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[48px] rounded-xl bg-emerald-600 px-4 py-2.5 text-[15px] font-semibold text-white shadow-lg shadow-emerald-700/25 transition-[transform,box-shadow,background-color] hover:bg-emerald-700 hover:shadow-emerald-700/35 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none motion-reduce:transition-none"
          >
            {isSubmitting ? "Signing you in..." : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          New here?{" "}
          <Link href="/auth/register" className={textLinkClass}>
            Create an account
          </Link>
        </p>

        <nav
          className="mt-6 border-t border-slate-200/90 pt-6 dark:border-slate-600/60"
          aria-label="Additional sign-in options"
        >
          <details className="group rounded-xl border border-slate-200/90 bg-slate-50/90 dark:border-slate-600/50 dark:bg-slate-900/35 overflow-hidden open:shadow-sm motion-safe:transition-shadow">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-left min-h-[48px] rounded-xl [&::-webkit-details-marker]:hidden marker:content-none hover:bg-slate-100/80 dark:hover:bg-slate-800/50 motion-safe:transition-colors">
              <span className="leading-snug pr-1">
                <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">
                  Other ways to sign in
                </span>
                <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                  Scout, club owner, or claim a profile
                </span>
              </span>
              <ChevronDownIcon
                className="h-5 w-5 shrink-0 text-slate-400 dark:text-slate-500 motion-safe:transition-transform motion-safe:duration-200 group-open:rotate-180"
                aria-hidden
              />
            </summary>

            <div className="border-t border-slate-200/80 px-4 pb-4 dark:border-slate-600/50">
              <ul className="divide-y divide-slate-200/80 dark:divide-slate-600/40">
                <li className="pt-4 pb-4 first:pt-3">
                  <Link href="/auth/claim" className={`${textLinkClass} text-[15px]`}>
                    Claim your profile
                  </Link>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Link your login to a name already in league records.
                  </p>
                </li>
                <li className="pb-4">
                  <Link href="/scout-mode/auth" className={`${textLinkClass} text-[15px]`}>
                    Scout sign-in
                  </Link>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    For scouts using the scouting workspace.
                  </p>
                </li>
                <li className="pb-1">
                  <Link href="/club-owner/auth" className={`${textLinkClass} text-[15px]`}>
                    Club owner sign-in
                  </Link>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Club dashboard. Invited by email? You can use the form above instead.
                  </p>
                </li>
              </ul>
            </div>
          </details>
        </nav>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto py-12 px-4">
          <div className="surface-card h-72 animate-pulse rounded-2xl bg-slate-100/80 dark:bg-slate-800/50" aria-hidden />
          <p className="mt-4 text-center text-sm text-slate-500">Loading…</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
