"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { RoleSwitcher } from "@/components/auth/RoleSwitcher";
import { mockValidationItems } from "@/lib/mock/validationItems";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    router.push("/");
  }

  const isLandingPage = pathname === "/";

  const showTeams =
    isAuthenticated && (user?.activeRole === "Captain" || user?.activeRole === "Club Owner");

  const showScoutMode = isAuthenticated && user?.activeRole === "Scouter";
  const scoutModeHref = user?.hasScoutMode ? "/scout-mode/dashboard" : "/scout-mode/auth";

  const pendingValidationCount = mockValidationItems.filter((i) => i.status === "pending").length;

  const isScouter = user?.activeRole === "Scouter";
  const isCaptain = isAuthenticated && user?.activeRole === "Captain";

  const appLinks: { href: string; label: string; badge?: number }[] = [
    ...(!isScouter && !isCaptain ? [{ href: "/players/dashboard", label: "My Performance" }] : []),
    ...(showTeams
      ? [
          { href: "/captain/team-dashboard", label: "Captain Hub" },
          { href: "/captain/requests", label: "Requests", badge: pendingValidationCount },
        ]
      : []),
    ...(showScoutMode ? [{ href: scoutModeHref, label: "Scout Mode" }] : []),
    { href: "/ai/analyst", label: "AI Analyst" },
    { href: "/profile", label: "Your Profile & Settings" },
  ];

  const landingLinks = [
    { href: "/#features", label: "Features" },
    { href: "/#scout-mode", label: "Scout Mode" },
    { href: "/#what-you-get", label: "What You Get" },
    { href: "/#pricing", label: "Season Pass" },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="sticky top-0 z-50 surface-glass-header shadow-sm shadow-slate-900/5 dark:shadow-black/20">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-xl font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors"
          >
            Your Middlesex CricketHub
          </Link>

          <button
            className="sm:hidden p-2 text-slate-600 dark:text-slate-300"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          <div className="hidden sm:flex items-center gap-6">
            {!isAuthenticated ? (
              <>
                <ul className="flex items-center gap-6">
                  {landingLinks.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 font-medium transition-colors text-sm"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700">
                  <Link
                    href="/auth/login"
                    className="text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 font-medium transition-colors text-sm"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/auth/claim"
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors text-sm"
                  >
                    Claim Your Profile
                  </Link>
                </div>
              </>
            ) : (
              <>
                <ul className="flex items-center gap-6">
                  {appLinks.map(({ href, label, badge }) => {
                    const active = isLinkActive(href);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          className={`relative font-medium transition-colors text-sm pb-1 ${
                            active
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400"
                          }`}
                          aria-current={active ? "page" : undefined}
                        >
                          {label}
                          {badge != null && badge > 0 && (
                            <span className="absolute -top-2 -right-4 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none px-1">
                              {badge}
                            </span>
                          )}
                          {active && (
                            <span className="absolute left-0 right-0 -bottom-[1.125rem] h-0.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700">
                  <RoleSwitcher />
                  <span className="text-xs text-slate-500 dark:text-slate-400 hidden lg:inline">
                    {user?.name}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                  >
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {menuOpen && (
          <div className="sm:hidden mt-4 flex flex-col gap-3 border-t border-slate-200 dark:border-slate-700 pt-4 pb-2">
            {!isAuthenticated ? (
              <>
                <ul className="space-y-2">
                  {landingLinks.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="block text-slate-600 dark:text-slate-300 hover:text-emerald-700 font-medium transition-colors"
                        onClick={() => setMenuOpen(false)}
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Link
                    href="/auth/login"
                    className="block text-slate-600 dark:text-slate-300 hover:text-emerald-700 font-medium"
                    onClick={() => setMenuOpen(false)}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/auth/claim"
                    className="block px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-center"
                    onClick={() => setMenuOpen(false)}
                  >
                    Claim Your Profile
                  </Link>
                </div>
              </>
            ) : (
              <>
                <ul className="space-y-1">
                  {appLinks.map(({ href, label, badge }) => {
                    const active = isLinkActive(href);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg font-medium transition-colors ${
                            active
                              ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                              : "text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setMenuOpen(false)}
                        >
                          {label}
                          {badge != null && badge > 0 && (
                            <span className="min-w-[20px] h-[20px] flex items-center justify-center rounded-full bg-rose-500 text-white text-[11px] font-bold leading-none px-1.5">
                              {badge}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {user?.name}
                    </span>
                    <RoleSwitcher />
                  </div>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
