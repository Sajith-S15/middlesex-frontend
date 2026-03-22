"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import type { AuthUser } from "@/lib/types/user";
import {
  BuildingOffice2Icon,
  ChevronRightIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";

const OWNER_DASHBOARD = "/captain/team-dashboard";

const FEATURES = [
  {
    icon: BuildingOffice2Icon,
    title: "Club-wide visibility",
    desc: "See every squad, division, and fixture under your club in one place.",
  },
  {
    icon: UserGroupIcon,
    title: "Squad & access control",
    desc: "Align captains, resolve roster conflicts, and keep data authoritative.",
  },
  {
    icon: ChartBarIcon,
    title: "Performance snapshots",
    desc: "Track how teams and players trend across the season without digging through spreadsheets.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Governance & trust",
    desc: "Approve changes that affect league records so your club stays audit-ready.",
  },
];

export default function ClubOwnerAuthPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAuthReady, login, setUser, logout } = useAuth();
  const [tab, setTab] = useState<"login" | "register">("login");

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ name: "", email: "", club: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthReady) return;
    if (user?.activeRole === "Club Owner") {
      router.replace(OWNER_DASHBOARD);
    }
  }, [isAuthReady, user, router]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    const found = login(loginForm.email, loginForm.password);
    if (!found) {
      setError(
        "No account found for that email. In this demo, try admin@example.com (club owner)."
      );
      setIsSubmitting(false);
      return;
    }

    if (!found.roles.includes("Club Owner")) {
      logout();
      setError(
        "This portal is for club owners only. Use player login for playing accounts, or sign in with an owner email (e.g. admin@example.com)."
      );
      setIsSubmitting(false);
      return;
    }

    router.push(OWNER_DASHBOARD);
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    const newUser: AuthUser = {
      id: "owner-" + Date.now(),
      email: registerForm.email,
      name: registerForm.name,
      roles: ["Club Owner"],
      activeRole: "Club Owner",
      playerId: "p1",
      teamId: "t1",
      plan: "Team Pro",
      hasCompletedCricketDNA: true,
    };
    setUser(newUser);
    router.push(OWNER_DASHBOARD);
  }

  if (!isAuthReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent placeholder-slate-400 dark:placeholder-slate-500 text-sm transition-shadow";
  const labelClass = "block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5";

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      {/* Left panel */}
      <div className="relative lg:w-[55%] bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 px-6 py-12 sm:px-10 lg:px-16 lg:py-20 flex flex-col justify-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute top-1/4 -right-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -left-20 w-72 h-72 bg-slate-500/20 rounded-full blur-[100px]" />

        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-200/90">
              Club administration
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight">
            Run your club with{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-400">
              clarity &amp; control
            </span>
          </h1>

          <p className="mt-4 text-base text-slate-300 leading-relaxed max-w-md">
            Sign in or register as a club owner to oversee teams, squads, and league data across
            Middlesex.
          </p>

          <div className="mt-10 space-y-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4 items-start group">
                <div className="shrink-0 w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center group-hover:bg-white/15 transition-colors">
                  <f.icon className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{f.title}</p>
                  <p className="text-sm text-slate-400 mt-0.5 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-white/10">
            <p className="text-xs text-slate-500">
              Looking for player stats?{" "}
              <Link href="/auth/login" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                Player login
              </Link>
              {" · "}
              <Link href="/scout-mode/auth" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                Scout Mode
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right panel: Auth form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-10 bg-white dark:bg-slate-900">
        <div className="w-full max-w-sm">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 mb-8">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setError("");
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
                tab === "login"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register");
                setError("");
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
                tab === "register"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-3.5 text-sm text-red-800 dark:text-red-200 mb-6 leading-relaxed">
              {error}
            </div>
          )}

          {tab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="owner-email" className={labelClass}>
                  Email
                </label>
                <input
                  id="owner-email"
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
                  className={inputClass}
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label htmlFor="owner-pass" className={labelClass}>
                  Password
                </label>
                <input
                  id="owner-pass"
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                  className={inputClass}
                  placeholder="Any password works in this demo"
                />
                <p className="mt-1 text-xs text-slate-400">Demo accepts any password.</p>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Continue to club dashboard
                    <ChevronRightIcon className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <label htmlFor="owner-reg-name" className={labelClass}>
                  Full Name
                </label>
                <input
                  id="owner-reg-name"
                  type="text"
                  required
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm((p) => ({ ...p, name: e.target.value }))}
                  className={inputClass}
                  placeholder="Alex Morgan"
                />
              </div>
              <div>
                <label htmlFor="owner-reg-email" className={labelClass}>
                  Email
                </label>
                <input
                  id="owner-reg-email"
                  type="email"
                  required
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm((p) => ({ ...p, email: e.target.value }))}
                  className={inputClass}
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label htmlFor="owner-reg-club" className={labelClass}>
                  Club name (optional)
                </label>
                <input
                  id="owner-reg-club"
                  type="text"
                  value={registerForm.club}
                  onChange={(e) => setRegisterForm((p) => ({ ...p, club: e.target.value }))}
                  className={inputClass}
                  placeholder="Ealing CC"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Create owner account &amp; continue
                    <ChevronRightIcon className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-slate-400">
            Not a club owner?{" "}
            <Link href="/" className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
              Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
