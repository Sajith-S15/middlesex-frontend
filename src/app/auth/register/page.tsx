"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/common/PageHeader";
import { useAuth } from "@/contexts/AuthContext";
import type { AuthUser } from "@/lib/types/user";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", club: "", isCaptain: false });
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update(field: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);

    const newUser: AuthUser = {
      id: "new-" + Date.now(),
      email: form.email,
      name: form.name,
      roles: form.isCaptain ? ["Player", "Captain"] : ["Player"],
      activeRole: "Player",
      playerId: "p1",
      teamId: "t1",
      plan: "Basic",
      hasCompletedCricketDNA: false,
    };
    setUser(newUser);
    router.push("/onboarding/cricket-dna");
  }

  return (
    <div className="max-w-md mx-auto py-12">
      <PageHeader
        title="Create Your Account"
        subtitle="Set up your account and start building your cricket story."
      />

      <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950 p-4 mb-6">
        <p className="text-sm text-blue-900 dark:text-blue-200">
          <span className="font-semibold">Quick heads up:</span> your captain may be asked to approve your profile so your data stays clean and duplicate-free.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Full Name *
          </label>
          <input
            id="name"
            type="text"
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-400"
            placeholder="Jonathan Smith"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Email *
          </label>
          <input
            id="reg-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-400"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="club" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Club (Optional)
          </label>
          <input
            id="club"
            type="text"
            value={form.club}
            onChange={(e) => update("club", e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-400"
            placeholder="Ealing CC"
          />
        </div>

        <div className="flex items-start gap-2.5">
          <input
            id="captain"
            type="checkbox"
            checked={form.isCaptain}
            onChange={(e) => update("isCaptain", e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 mt-0.5"
          />
          <label htmlFor="captain" className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            I am a team captain and can help validate player data
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Creating your account..." : "Create account and continue"}
        </button>
      </form>

      <div className="mt-6 text-center space-y-3 text-sm text-slate-600 dark:text-slate-400">
        <p>
          Already in the league records?{" "}
          <Link href="/auth/claim" className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
            Claim your existing profile
          </Link>
        </p>
        <p>
          <span className="font-medium text-slate-700 dark:text-slate-300">Club officials:</span>{" "}
          <Link href="/club-owner/auth" className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
            Club owner sign-in
          </Link>
          .{" "}
          <span className="font-medium text-slate-700 dark:text-slate-300">Scouts:</span>{" "}
          <Link href="/scout-mode/auth" className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
            Sign in to Scout Mode
          </Link>
          .
        </p>
        <p>
          Already have an account?{" "}
          <Link href="/auth/login" className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
