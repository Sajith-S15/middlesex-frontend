import Link from "next/link";
import type { Match } from "@/lib/types/match";
import type { Team } from "@/lib/types/team";

interface CaptainDashboardHeroProps {
  team: Team;
  nextFixture: Match | null;
}

function formatFixtureDate(date: string): string {
  return new Date(date).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function CaptainDashboardHero({ team, nextFixture }: CaptainDashboardHeroProps) {
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            Captain control room
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{team.name}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {team.club} · {team.division}
          </p>
          {nextFixture ? (
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Next fixture:{" "}
              <span className="font-semibold">
                {nextFixture.homeTeam.replace(" 1st XI", "")} vs {nextFixture.awayTeam.replace(" 1st XI", "")}
              </span>{" "}
              on {formatFixtureDate(nextFixture.date)}
            </p>
          ) : (
            <p className="text-sm text-amber-700 dark:text-amber-300">No upcoming fixture found for this team.</p>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">
          <Link
            href="/captain/availability"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Review next-match squad
          </Link>
          <Link
            href="/captain/availability"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Open availability
          </Link>
          <Link
            href="/captain/validation-queue"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Validation queue
          </Link>
          <Link
            href="/captain/squad-link"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Share squad link
          </Link>
        </div>
      </div>
    </section>
  );
}
