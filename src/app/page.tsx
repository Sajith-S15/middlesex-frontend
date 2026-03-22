"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { mockMatches } from "@/lib/mock/matches";
import { mockPlayers } from "@/lib/mock/players";
import type { Player } from "@/lib/types/player";
import type { Match } from "@/lib/types/match";
import {
  ChartBarIcon,
  SparklesIcon,
  MapPinIcon,
  BuildingOfficeIcon,
  MagnifyingGlassIcon,
  FlagIcon,
  UserCircleIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

/** Entry point for Scout Mode funnel — unauthenticated users start at auth. */
const SCOUT_MODE_UNLOCK_HREF = "/scout-mode/auth";

export default function LandingPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      const dest =
        user?.activeRole === "Scouter" && user?.hasScoutMode
          ? "/scout-mode/dashboard"
          : "/players/dashboard";
      router.replace(dest);
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="space-y-20 py-6 sm:py-10">
      {/* Hero Section */}
      <section className="text-center py-12 sm:py-20">
        <div className="space-y-6 max-w-3xl mx-auto px-4">
          <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight leading-tight">
            Your Cricket Journey,
            <span className="block text-emerald-600 dark:text-emerald-400">
              Built Around You
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 leading-relaxed">
            Track your progress, sharpen your decisions, and run your team with confidence.
            Everything is tailored to how you play in Middlesex league cricket.
          </p>
          {/* Single primary entry: claim first. Log in + Scout Mode are secondary text links — avoids competing hero CTAs */}
          <div className="flex flex-col items-center gap-3 pt-4">
            <Link
              href="/auth/claim"
              className="min-h-[48px] w-full max-w-sm inline-flex items-center justify-center px-8 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
            >
              Claim your profile
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Already registered?{" "}
              <Link
                href="/auth/login"
                className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                Log in
              </Link>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 max-w-md">
              Scouting for your club?{" "}
              <Link
                href="/#scout-mode"
                className="font-medium text-emerald-700/90 dark:text-emerald-400 hover:underline"
              >
                Scout Mode
              </Link>{" "}
              is a separate paid add-on — details below.
            </p>
          </div>

        </div>
      </section>

      {/* Who it's for — vector icons (not emoji) for consistent rendering and accessibility */}
      <section id="features" className="max-w-5xl mx-auto px-4 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Who it&apos;s for
          </h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Pick the hat you wear most often—each role opens the tools that matter for that job.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <RoleCard
            title="Player"
            description="Track your stats, build your match record, and get coaching suggestions tailored to how you play."
            icon={UserCircleIcon}
          />
          <RoleCard
            title="Captain"
            description="Plan your squad, verify player updates, and keep match-day availability clear for everyone."
            icon={ShieldCheckIcon}
          />
          <RoleCard
            title="Club Owner"
            description="Oversee squads in your club, resolve data conflicts, and control who can edit what."
            icon={BuildingOfficeIcon}
          />
          <RoleCard
            title="Scouter"
            description="Optional paid Scout Mode: shortlist prospects with filters, metrics, and AI support—only if scouting is your job."
            icon={MagnifyingGlassIcon}
          />
        </div>
      </section>

      {/* Core Features Section */}
      <section id="what-you-get" className="max-w-5xl mx-auto px-4 scroll-mt-24">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-center mb-12">
          What You Get
        </h2>
        {/* Asymmetrical masonry: Primary feature spans 2 cols on desktop, others in 2x2 grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureModule
            title="Personal analytics dashboard"
            description="See your numbers clearly with rich visuals, player cards, momentum indicators, and achievement badges."
            icon={ChartBarIcon}
            variant="primary"
            className="lg:col-span-1"
          />
          <FeatureModule
            title="AI analyst and match reporting"
            description="Ask tactical questions in plain language and generate ready-to-share match reports."
            icon={SparklesIcon}
          />
          <FeatureModule
            title="Captain Toolkit"
            description="Track availability, validate updates, and keep your squad ready before match day."
            icon={MapPinIcon}
          />
          <FeatureModule
            title="Club Owner Dashboard"
            description="Stay on top of squads, resolve conflicts quickly, and manage access in one place."
            icon={BuildingOfficeIcon}
          />
          <FeatureModule
            title="Scout Mode (Paid Add-on)"
            description="Use filters, sort metrics, and AI recommendations to build a sharper shortlist."
            icon={MagnifyingGlassIcon}
          />
          <FeatureModule
            title="Coaching & Development Plans"
            description="Get a practical improvement roadmap with AI drill suggestions and progress tracking over the season."
            icon={FlagIcon}
          />
        </div>
      </section>

      {/* Scout Mode Section */}
      <ScoutModeSection />

      {/* Social Proof / Trust Section */}
      <section className="max-w-5xl mx-auto px-4 py-12 bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-slate-800 dark:to-slate-800 rounded-2xl">
        <div className="text-center space-y-6">
          <div className="inline-block px-3 py-1 rounded-full bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs font-semibold uppercase">
            Early access
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Built for your Middlesex cricket season
          </h3>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Official scorecards often miss important context. This platform helps you and your team keep a complete, verified record of every game.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 max-w-2xl mx-auto">
            <Testimonial
              quote="I can finally track performances that usually never make it into official records."
              attribution="Sample feedback"
            />
            <Testimonial
              quote="The AI feedback helps us see what to keep doing and what to fix next."
              attribution="Sample feedback"
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-5xl mx-auto px-4 scroll-mt-24">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-center mb-12">
          Choose Your Season Pass
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <PricingCard
            name="Basic"
            price="Free"
            features={[
              "Essential averages and stats",
              "3 AI queries per week",
              "Standard badges",
              "Update your own record",
            ]}
            highlighted={false}
          />
          <PricingCard
            name="Player Pass"
            price="£20/year"
            features={[
              "Full analytics + player card",
              "Unlimited AI chat",
              "Custom player profile card",
              "Advanced insights",
            ]}
            highlighted={true}
          />
          <PricingCard
            name="Team Pro"
            price="£150/year"
            features={[
              "Full team management dashboard",
              "Strategy & selection AI",
              "Validate & edit team data",
              "Automated match reports",
            ]}
            highlighted={false}
          />
        </div>
        <div className="text-center mt-8">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Every Season Pass includes core analytics and AI support. Scout Mode is a separate paid add-on for scouting workflows.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 p-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Scout Mode (Paid Add-on)</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl">
                For scouters: filter players by season, sort prospect columns, and ask AI questions. Scout Mode activation is separate from claiming a player profile.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href={SCOUT_MODE_UNLOCK_HREF}
                className="px-6 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors text-center"
              >
                Unlock Scout Mode
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function RoleCard({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}) {
  const bgClass = "bg-white/95 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/60";

  return (
    <div className={`rounded-2xl p-5 shadow-sm ${bgClass}`}>
      <div className="w-10 h-10 mb-3 flex items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400">
        <Icon className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h3 className="font-bold text-slate-900 dark:text-slate-50 tracking-tight">{title}</h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{description}</p>
    </div>
  );
}

function FeatureModule({
  title,
  description,
  icon: IconComponent,
  variant = "secondary",
  className = "",
}: {
  title: string;
  description: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const isPrimary = variant === "primary";
  
  return (
    <div
      className={`rounded-2xl border transition-all duration-200 p-6 shadow-sm hover:shadow-md focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${className} ${
        isPrimary
          ? "border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/50 via-white to-white dark:from-emerald-950/30 dark:via-slate-800 dark:to-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700"
          : "border-slate-200/80 dark:border-slate-700/60 bg-white/95 dark:bg-slate-800/80 hover:border-slate-300/90 dark:hover:border-slate-600"
      }`}
      role="article"
      aria-label={title}
    >
      <div className={`w-10 h-10 mb-3 flex items-center justify-center ${isPrimary ? "text-emerald-600 dark:text-emerald-400" : "text-slate-600 dark:text-slate-400"}`}>
        <IconComponent strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{description}</p>
    </div>
  );
}

function Testimonial({ quote, attribution }: { quote: string; attribution: string }) {
  return (
    <div className="rounded-xl border border-slate-200/70 dark:border-slate-600/50 bg-white/90 dark:bg-slate-700/80 p-4 text-left shadow-sm">
      <p className="text-sm text-slate-600 dark:text-slate-300 italic mb-2">"{quote}"</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{attribution}</p>
    </div>
  );
}

function PricingCard({
  name,
  price,
  features,
  highlighted,
}: {
  name: string;
  price: string;
  features: string[];
  highlighted: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-6 transition-all ${
        highlighted
          ? "border-2 border-emerald-600/90 bg-gradient-to-b from-emerald-50 to-white dark:from-emerald-950/80 dark:to-slate-800/90 shadow-lg scale-105"
          : "border border-slate-200/80 dark:border-slate-700/60 bg-white/95 dark:bg-slate-800/80 shadow-sm"
      }`}
    >
      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{name}</h3>
      <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">{price}</p>
      {highlighted && (
        <span className="inline-block mt-2 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-200 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
          Most Popular
        </span>
      )}
      <ul className="mt-6 space-y-3">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">✓</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <button
        className={`w-full mt-6 py-2 rounded-lg font-semibold transition-colors ${
          highlighted
            ? "bg-emerald-600 text-white hover:bg-emerald-700"
            : "bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
        }`}
      >
        {highlighted ? "Choose this pass" : "See plan details"}
      </button>
    </div>
  );
}

function ScoutModeSection() {
  const seasons = useMemo(() => {
    const unique = Array.from(new Set(mockMatches.map((m: Match) => m.season)));
    return unique.sort((a, b) => Number(a) - Number(b));
  }, []);

  const currentSeason = seasons[seasons.length - 1] ?? "2025";
  const [season, setSeason] = useState<string>(currentSeason);
  const [batterSortKey, setBatterSortKey] = useState<BatterSortKey>("runs");
  const [batterSortDir, setBatterSortDir] = useState<SortDir>("desc");
  const [bowlerSortKey, setBowlerSortKey] = useState<BowlerSortKey>("wickets");
  const [bowlerSortDir, setBowlerSortDir] = useState<SortDir>("desc");

  const seasonProspects = useMemo(() => {
    const baseYear = 2024;
    const seasonYear = Number(season);
    const delta = Number.isFinite(seasonYear) ? seasonYear - baseYear : 0;

    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
    const runFactor = 1 + delta * 0.08;
    const wicketFactor = 1 + delta * 0.06;

    const toBatterRow = (p: Player): BatterRow | null => {
      const role =
        p.primaryRole === "Batter" ? "BAT" : p.primaryRole === "Bowler" ? "BOWL" : p.primaryRole === "Wicket Keeper" ? "WK" : "AR";

      if (role !== "BAT" && role !== "WK" && role !== "AR") return null;

      const runs = Math.round(p.metrics.runs * runFactor);
      const strikeRate = clamp(p.metrics.strikeRate + delta * 2.5, 35, 220);
      const average = clamp(p.metrics.average + delta * 0.9, 5, 90);

      return {
        id: p.id,
        name: p.name,
        club: p.club,
        team: p.team,
        division: p.division,
        role: p.primaryRole,
        availability: p.availability,
        runs,
        strikeRate,
        average,
      };
    };

    const toBowlerRow = (p: Player): BowlerRow | null => {
      const role =
        p.primaryRole === "Batter" ? "BAT" : p.primaryRole === "Bowler" ? "BOWL" : p.primaryRole === "Wicket Keeper" ? "WK" : "AR";

      if (role !== "BOWL" && role !== "AR") return null;

      const wickets = Math.round(p.metrics.wickets * wicketFactor);
      const economy = clamp(p.metrics.economy + delta * 0.15, 2, 12);
      const strikeRate = clamp(p.metrics.strikeRate + delta * 2.0, 25, 220);
      const average = clamp(p.metrics.average + delta * 0.7, 5, 90);

      return {
        id: p.id,
        name: p.name,
        club: p.club,
        team: p.team,
        division: p.division,
        role: p.primaryRole,
        availability: p.availability,
        wickets,
        economy,
        strikeRate,
        average,
      };
    };

    const batters = mockPlayers.map(toBatterRow).filter(Boolean) as BatterRow[];
    const bowlers = mockPlayers.map(toBowlerRow).filter(Boolean) as BowlerRow[];
    return { batters, bowlers };
  }, [season]);

  const batters = useMemo(() => {
    const sorted = [...seasonProspects.batters].sort((a, b) => {
      const dir = batterSortDir === "asc" ? 1 : -1;
      if (batterSortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (batterSortKey === "role") return a.role.localeCompare(b.role) * dir;
      if (batterSortKey === "availability")
        return a.availability.localeCompare(b.availability) * dir;

      const av = a[batterSortKey];
      const bv = b[batterSortKey];
      return (av - bv) * dir;
    });
    return sorted;
  }, [seasonProspects.batters, batterSortKey, batterSortDir]);

  const bowlers = useMemo(() => {
    const sorted = [...seasonProspects.bowlers].sort((a, b) => {
      const dir = bowlerSortDir === "asc" ? 1 : -1;
      if (bowlerSortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (bowlerSortKey === "role") return a.role.localeCompare(b.role) * dir;
      if (bowlerSortKey === "availability")
        return a.availability.localeCompare(b.availability) * dir;

      const av = a[bowlerSortKey];
      const bv = b[bowlerSortKey];
      return (av - bv) * dir;
    });
    return sorted;
  }, [seasonProspects.bowlers, bowlerSortKey, bowlerSortDir]);

  return (
    <section id="scout-mode" className="max-w-5xl mx-auto px-4 scroll-mt-24">
      <div className="mb-10">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-center md:text-left">
          Scout Mode for You
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 max-w-2xl">
          If you scout talent, this paid add-on is separate from player profiles. This preview uses demo data so you can test filters, sorting, and AI prompts. Use{" "}
          <span className="font-semibold text-slate-800 dark:text-slate-200">Unlock Scout Mode</span> for the dedicated enablement flow (not the same as claiming your profile).
        </p>
        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <Link
            href={SCOUT_MODE_UNLOCK_HREF}
            className="min-h-[48px] inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors text-center"
          >
            Unlock Scout Mode
          </Link>
        </div>
      </div>

      {/* Tables + filters */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <label htmlFor="scout-season" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Choose season
          </label>
          <select
            id="scout-season"
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {seasons.map((s) => (
              <option key={s} value={s}>
                {s === currentSeason ? `Current Season (${s})` : `Season ${s}`}
              </option>
            ))}
          </select>
        </div>

        {/* Flex + equal-width columns + stretch avoids grid baseline/center quirks so card tops line up (Gestalt alignment) */}
        <div className="flex flex-col lg:flex-row lg:items-stretch gap-6">
          <div className="min-w-0 flex-1 flex">
            <ProspectsTable
              variant="batters"
              season={season}
              rows={batters}
              sortKey={batterSortKey}
              sortDir={batterSortDir}
              onChangeSort={(key, dir) => {
                setBatterSortKey(key);
                setBatterSortDir(dir);
              }}
            />
          </div>
          <div className="min-w-0 flex-1 flex">
            <ProspectsTable
              variant="bowlers"
              season={season}
              rows={bowlers}
              sortKey={bowlerSortKey}
              sortDir={bowlerSortDir}
              onChangeSort={(key, dir) => {
                setBowlerSortKey(key);
                setBowlerSortDir(dir);
              }}
            />
          </div>
        </div>

        <ScoutModeAI
          season={season}
          batters={seasonProspects.batters}
          bowlers={seasonProspects.bowlers}
        />
      </div>
    </section>
  );
}

type SortDir = "asc" | "desc";

type BatterRow = {
  id: string;
  name: string;
  club: string;
  team: string;
  division: string;
  role: Player["primaryRole"];
  availability: Player["availability"];
  runs: number;
  strikeRate: number;
  average: number;
};

type BowlerRow = {
  id: string;
  name: string;
  club: string;
  team: string;
  division: string;
  role: Player["primaryRole"];
  availability: Player["availability"];
  wickets: number;
  economy: number;
  strikeRate: number;
  average: number;
};

type BatterSortKey = "name" | "role" | "availability" | "runs" | "average" | "strikeRate";
type BowlerSortKey = "name" | "role" | "availability" | "wickets" | "economy" | "average" | "strikeRate";

function ProspectsTable({
  variant,
  season,
  rows,
  sortKey,
  sortDir,
  onChangeSort,
}: {
  variant: "batters";
  season: string;
  rows: BatterRow[];
  sortKey: BatterSortKey;
  sortDir: SortDir;
  onChangeSort: (key: BatterSortKey, dir: SortDir) => void;
} | {
  variant: "bowlers";
  season: string;
  rows: BowlerRow[];
  sortKey: BowlerSortKey;
  sortDir: SortDir;
  onChangeSort: (key: BowlerSortKey, dir: SortDir) => void;
}) {
  const isBatters = variant === "batters";
  const headerRowBg = "bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700";

  const sortButtonClass =
    "inline-flex items-center gap-2 text-xs uppercase tracking-wide font-semibold text-slate-600 dark:text-slate-300 hover:opacity-90 transition-opacity";

  const toggleSort = (key: typeof sortKey) => {
    const nextDir: SortDir = key === sortKey ? (sortDir === "asc" ? "desc" : "asc") : "desc";
    onChangeSort(key as any, nextDir);
  };

  const availabilityBadge = (availability: "IN" | "OUT") => {
    return (
      <span
        className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${
          availability === "IN"
            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
            : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200"
        }`}
      >
        {availability}
      </span>
    );
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white/95 dark:bg-slate-800/80 overflow-hidden shadow-sm">
      <div className="shrink-0 p-4 border-b border-slate-200 dark:border-slate-700 flex items-start justify-between gap-4 min-h-[5.25rem]">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isBatters ? "Batters" : "Bowlers"}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {rows.length} prospects in season {season}
          </p>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 italic hidden sm:block">
          Demo data
        </p>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-x-auto overflow-y-visible">
        <table className="w-full text-sm">
          <thead>
            <tr className={headerRowBg}>
              <th
                className="px-4 py-3 text-left"
                aria-sort={sortKey === "name" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
              >
                <button type="button" className={sortButtonClass} onClick={() => toggleSort("name" as any)}>
                  Player
                  {sortKey === "name" && <SortIndicator dir={sortDir} />}
                </button>
              </th>

              <th
                className="px-4 py-3 text-left hidden sm:table-cell"
                aria-sort={sortKey === "role" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
              >
                <button type="button" className={sortButtonClass} onClick={() => toggleSort("role" as any)}>
                  Role
                  {sortKey === "role" && <SortIndicator dir={sortDir} />}
                </button>
              </th>

              <th
                className="px-4 py-3 text-right hidden md:table-cell"
                aria-sort={sortKey === "availability" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
              >
                <button type="button" className={sortButtonClass} onClick={() => toggleSort("availability" as any)}>
                  Availability
                  {sortKey === "availability" && <SortIndicator dir={sortDir} />}
                </button>
              </th>

              {isBatters ? (
                <>
                  <th
                    className="px-4 py-3 text-right"
                    aria-sort={sortKey === "runs" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button type="button" className={sortButtonClass} onClick={() => toggleSort("runs" as any)}>
                      Runs
                      {sortKey === "runs" && <SortIndicator dir={sortDir} />}
                    </button>
                  </th>
                  <th
                    className="px-4 py-3 text-right"
                    aria-sort={sortKey === "average" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button type="button" className={sortButtonClass} onClick={() => toggleSort("average" as any)}>
                      Avg
                      {sortKey === "average" && <SortIndicator dir={sortDir} />}
                    </button>
                  </th>
                  <th
                    className="px-4 py-3 text-right"
                    aria-sort={sortKey === "strikeRate" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button type="button" className={sortButtonClass} onClick={() => toggleSort("strikeRate" as any)}>
                      SR
                      {sortKey === "strikeRate" && <SortIndicator dir={sortDir} />}
                    </button>
                  </th>
                </>
              ) : (
                <>
                  <th
                    className="px-4 py-3 text-right"
                    aria-sort={sortKey === "wickets" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button type="button" className={sortButtonClass} onClick={() => toggleSort("wickets" as any)}>
                      Wkts
                      {sortKey === "wickets" && <SortIndicator dir={sortDir} />}
                    </button>
                  </th>
                  <th
                    className="px-4 py-3 text-right"
                    aria-sort={sortKey === "economy" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button type="button" className={sortButtonClass} onClick={() => toggleSort("economy" as any)}>
                      Econ
                      {sortKey === "economy" && <SortIndicator dir={sortDir} />}
                    </button>
                  </th>
                  <th
                    className="px-4 py-3 text-right"
                    aria-sort={sortKey === "average" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button type="button" className={sortButtonClass} onClick={() => toggleSort("average" as any)}>
                      Avg
                      {sortKey === "average" && <SortIndicator dir={sortDir} />}
                    </button>
                  </th>
                  <th
                    className="px-4 py-3 text-right"
                    aria-sort={sortKey === "strikeRate" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button type="button" className={sortButtonClass} onClick={() => toggleSort("strikeRate" as any)}>
                      SR
                      {sortKey === "strikeRate" && <SortIndicator dir={sortDir} />}
                    </button>
                  </th>
                </>
              )}
            </tr>
          </thead>

          <tbody>
            {rows.map((row: BatterRow | BowlerRow) => {
              const blurStyle = { filter: "blur(5px)", WebkitFilter: "blur(5px)" } as const;
              return (
                <tr
                  key={row.id}
                  className="border-t border-slate-100 dark:border-slate-700"
                >
                  <td className="px-4 py-3 select-none" style={blurStyle}>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {row.name}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400 hidden sm:table-cell select-none" style={blurStyle}>
                    {row.role}
                  </td>

                  <td className="px-4 py-3 text-right hidden md:table-cell select-none" style={blurStyle}>{availabilityBadge(row.availability)}</td>

                  {isBatters ? (
                    <>
                      <td className="px-4 py-3 text-right select-none" style={blurStyle}>
                        <span className="font-bold text-slate-900 dark:text-slate-100">{(row as BatterRow).runs}</span>
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 select-none" style={blurStyle}>
                        {(row as BatterRow).average.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-indigo-600 dark:text-indigo-400 select-none" style={blurStyle}>
                        {(row as BatterRow).strikeRate.toFixed(1)}
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-right select-none" style={blurStyle}>
                        <span className="font-bold text-slate-900 dark:text-slate-100">{(row as BowlerRow).wickets}</span>
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-amber-700 dark:text-amber-300 select-none" style={blurStyle}>
                        {(row as BowlerRow).economy.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 select-none" style={blurStyle}>
                        {(row as BowlerRow).average.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-indigo-600 dark:text-indigo-400 select-none" style={blurStyle}>
                        {(row as BowlerRow).strikeRate.toFixed(1)}
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={variant === "batters" ? 6 : 7} className="px-4 py-10 text-center text-slate-400">
                  No prospects match your current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
        {/* Locked overlay */}
        <div
          className="pointer-events-none absolute inset-0 top-[3.5rem] flex items-center justify-center"
          aria-hidden
        >
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/70 dark:bg-white/10 backdrop-blur-sm shadow-lg">
            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>
            <span className="text-xs font-bold text-white tracking-wide">Unlock to reveal</span>
          </div>
        </div>
      </div>

      <div className="shrink-0 p-4 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
        Tip: click any column header to sort. This is demo data -{" "}
        <Link href={SCOUT_MODE_UNLOCK_HREF} className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
          unlock Scout Mode
        </Link>{" "}
        for full league data (separate from claiming your profile).
      </div>
    </div>
  );
}

function SortIndicator({ dir }: { dir: SortDir }) {
  return (
    <span className="inline-flex items-center justify-center w-4 h-4">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {dir === "asc" ? <path d="M7 14l5-5 5 5" /> : <path d="M7 10l5 5 5-5" />}
      </svg>
    </span>
  );
}

function ScoutModeAI({
  season,
  batters,
  bowlers,
}: {
  season: string;
  batters: BatterRow[];
  bowlers: BowlerRow[];
}) {
  const quickQuestions = [
    "Show me the best run scorers",
    "Show me bowlers taking wickets",
    "Suggest a pace bowler for impact spells",
    "Who looks most consistent this season?",
  ];

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{
    summary: string;
    batters?: Array<{ id: string; name: string; team: string; metric: string }>;
    bowlers?: Array<{ id: string; name: string; team: string; metric: string }>;
  } | null>(null);

  const handleAsk = () => {
    const q = question.trim().toLowerCase();
    if (!q) return;

    const mentionsBatters = /batter|runs|strike|average|bat/i.test(q);
    const mentionsBowlers = /bowler|wicket|wickets|economy|econ|pace|spin|strike/i.test(q);

    const wantsPace = /pace|fast/i.test(q);
    const wantsSpin = /spin/i.test(q);
    const wantsWickets = /wicket/i.test(q);

    const sortBatters = (list: BatterRow[]) => {
      const byRuns = [...list].sort((a, b) => b.runs - a.runs);
      const byAvg = [...list].sort((a, b) => b.average - a.average);
      const bySR = [...list].sort((a, b) => b.strikeRate - a.strikeRate);

      if (mentionsBatters && /average/.test(q)) return byAvg;
      if (mentionsBatters && /(sr|strike rate|strike)/.test(q)) return bySR;
      return byRuns;
    };

    const sortBowlers = (list: BowlerRow[]) => {
      const byWkts = [...list].sort((a, b) => b.wickets - a.wickets);
      const byEcon = [...list].sort((a, b) => a.economy - b.economy);
      const byAvg = [...list].sort((a, b) => b.average - a.average);

      if (wantsWickets) return byWkts;
      if (/(econ|economy)/.test(q)) return byEcon;
      if (mentionsBowlers && /(average|avg)/.test(q)) return byAvg;
      return byWkts;
    };

    // Since this is preview-mode, we don’t have full pace/spin breakdown for every row.
    const topBatters = sortBatters(batters).slice(0, 3);
    const topBowlers = sortBowlers(bowlers).slice(0, 3);

    const summary = `Preview for season ${season} using demo data. Based on your question, here are players you can review next.`;

    const next = {
      summary,
      ...(mentionsBatters || (!mentionsBatters && !mentionsBowlers)
        ? {
            batters: topBatters.map((b) => ({
              id: b.id,
              name: b.name,
              team: b.team,
              metric: `Runs ${b.runs} · Avg ${b.average.toFixed(1)}`,
            })),
          }
        : {}),
      ...(mentionsBowlers || (!mentionsBatters && !mentionsBowlers) || wantsPace || wantsSpin
        ? {
            bowlers: topBowlers.map((b) => ({
              id: b.id,
              name: b.name,
              team: b.team,
              metric: `Wkts ${b.wickets} · Econ ${b.economy.toFixed(1)}`,
            })),
          }
        : {}),
    };

    setAnswer(next);
    setQuestion("");
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white/95 dark:bg-slate-800/80 overflow-hidden shadow-sm">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">AI Player Finder</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Ask a scouting question and get a shortlist. This preview runs on demo data; unlock Scout Mode for full-league discovery.
        </p>
      </div>

      <div className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="scout-ai-question" className="sr-only">
            Ask Scout Mode
          </label>
          <input
            id="scout-ai-question"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., Who is most likely to score 30+ runs this season?"
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="button"
            onClick={handleAsk}
            className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            Find shortlist
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {quickQuestions.map((q) => (
            <button
              key={q}
              type="button"
              className="px-3 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors"
              onClick={() => setQuestion(q)}
            >
              {q}
            </button>
          ))}
        </div>

        {answer && (
          <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/30 p-4">
            <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">{answer.summary}</p>

            {answer.batters && answer.batters.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                  Suggested batters
                </p>
                <div className="space-y-2">
                  {answer.batters.map((b) => (
                    <div key={b.id} className="flex items-start justify-between gap-4">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{b.name}</p>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 text-right">{b.metric}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {answer.bowlers && answer.bowlers.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                  Suggested bowlers
                </p>
                <div className="space-y-2">
                  {answer.bowlers.map((b) => (
                    <div key={b.id} className="flex items-start justify-between gap-4">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{b.name}</p>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 text-right">{b.metric}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Unlock to run AI search across full league data.
              </p>
              <Link
                href={SCOUT_MODE_UNLOCK_HREF}
                className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors text-center"
              >
                Unlock Scout Mode
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
