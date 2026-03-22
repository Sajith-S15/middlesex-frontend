import Link from "next/link";
import type { OppositionPlayer } from "@/lib/types/match";

interface CaptainOppositionSnapshotProps {
  opponentName: string | null;
  recentForm: string | null;
  topBatter: OppositionPlayer | null;
  topBowler: OppositionPlayer | null;
  strengthInsight: string;
  weaknessInsight: string;
}

export function CaptainOppositionSnapshot({
  opponentName,
  recentForm,
  topBatter,
  topBowler,
  strengthInsight,
  weaknessInsight,
}: CaptainOppositionSnapshotProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Opposition Snapshot</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">Compact tactical preview before full match prep.</p>
      </div>

      <article className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
        {opponentName ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-lg font-semibold text-slate-900 dark:text-white">{opponentName.replace(" 1st XI", "")}</p>
              <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                Form: {recentForm ?? "N/A"}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">Top batter</p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">{topBatter?.name ?? "N/A"}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {topBatter?.stats?.runs ?? "-"} runs · Avg {topBatter?.stats?.average ?? "-"}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">Top bowler</p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">{topBowler?.name ?? "N/A"}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {topBowler?.stats?.wickets ?? "-"} wickets · Econ {topBowler?.stats?.economy ?? "-"}
                </p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/20 p-3 text-sm text-blue-900 dark:text-blue-200">
                <p className="font-semibold">Strength insight</p>
                <p className="mt-1">{strengthInsight}</p>
              </div>
              <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20 p-3 text-sm text-amber-900 dark:text-amber-200">
                <p className="font-semibold">Weakness insight</p>
                <p className="mt-1">{weaknessInsight}</p>
              </div>
            </div>

            <Link
              href="/captain/availability"
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-900 transition-colors hover:bg-slate-700 dark:hover:bg-slate-200"
            >
              Open full match prep
            </Link>
          </div>
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-300">No upcoming opposition data yet.</p>
        )}
      </article>
    </section>
  );
}
