import Link from "next/link";
import type { Player, RoleCode } from "@/lib/types/player";

interface CaptainSelectionReadinessProps {
  availablePoolCount: number;
  roleCoverage: Record<RoleCode, number>;
  missingCriticalRoles: string[];
  inFormPlayers: Player[];
  keyAbsences: Player[];
  selectionConfidence: "High" | "Medium" | "Low";
  teamPulse: {
    recentForm: Array<"W" | "L" | "D">;
    topContributors: {
      batter: Player | null;
      bowler: Player | null;
      wicketKeeper: Player | null;
      allRounder: Player | null;
    };
    battingStrengthPct: number;
    bowlingStrengthPct: number;
    fieldingDisciplineEstimatePct: number;
  };
}

function confidenceClasses(confidence: "High" | "Medium" | "Low"): string {
  if (confidence === "High") return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200";
  if (confidence === "Medium") return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200";
  return "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-200";
}

function formatRoleLabel(role: RoleCode): string {
  if (role === "BAT") return "Batters";
  if (role === "BOWL") return "Bowlers";
  if (role === "WK") return "Wicket keepers";
  return "All-rounders";
}

export function CaptainSelectionReadiness({
  availablePoolCount,
  roleCoverage,
  missingCriticalRoles,
  inFormPlayers,
  keyAbsences,
  selectionConfidence,
  teamPulse,
}: CaptainSelectionReadinessProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Selection Readiness</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Decision-support view for role balance and next-match squad strength.
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${confidenceClasses(selectionConfidence)}`}>
          Selection confidence: {selectionConfidence}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Available pool</p>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{availablePoolCount}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Players currently marked IN</p>
        </article>

        <article className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Role coverage</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(Object.keys(roleCoverage) as RoleCode[]).map((role) => (
              <div key={role} className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">{formatRoleLabel(role)}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{roleCoverage[role]}</p>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Alerts and in-form players</p>
          <div className="mt-3 space-y-3">
            {missingCriticalRoles.length > 0 ? (
              <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20 p-3 text-sm text-amber-900 dark:text-amber-200">
                Missing depth: {missingCriticalRoles.join(", ")}
              </div>
            ) : (
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/20 p-3 text-sm text-emerald-900 dark:text-emerald-200">
                Core role coverage looks balanced for next-match selection.
              </div>
            )}

            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">In-form players</p>
              <ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-200">
                {inFormPlayers.map((player) => (
                  <li key={player.id}>
                    {player.name} · {player.primaryRole}
                  </li>
                ))}
              </ul>
            </div>

            {keyAbsences.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Key absences</p>
                <ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-200">
                  {keyAbsences.map((player) => (
                    <li key={player.id}>
                      {player.name} · {player.primaryRole}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Team Pulse</p>
            <Link href="/captain/availability" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline">
              View full squad inputs
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-2">
              <p className="text-xs text-slate-600 dark:text-slate-300">Batting</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{teamPulse.battingStrengthPct}%</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-2">
              <p className="text-xs text-slate-600 dark:text-slate-300">Bowling</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{teamPulse.bowlingStrengthPct}%</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-2">
              <p className="text-xs text-slate-600 dark:text-slate-300">Discipline*</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{teamPulse.fieldingDisciplineEstimatePct}%</p>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Recent form: {teamPulse.recentForm.length > 0 ? teamPulse.recentForm.join(" · ") : "No recent data"}
          </p>
          <div className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-200">
            <p>Top batter: {teamPulse.topContributors.batter?.name ?? "N/A"}</p>
            <p>Top bowler: {teamPulse.topContributors.bowler?.name ?? "N/A"}</p>
            <p>Top all-rounder: {teamPulse.topContributors.allRounder?.name ?? "N/A"}</p>
            <p>Lead keeper: {teamPulse.topContributors.wicketKeeper?.name ?? "N/A"}</p>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">*Estimated from current mock data.</p>
        </article>
      </div>
    </section>
  );
}
