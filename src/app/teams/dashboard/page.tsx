import { getTeamById, getTeamPlayers } from "@/lib/mockDataClient";
import { TeamSquadTable } from "@/components/teams/TeamSquadTable";
import { PageHeader } from "@/components/common/PageHeader";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function TeamDashboardPage() {
  const team = getTeamById("t1")!;
  const players = getTeamPlayers("t1");

  return (
    <RequireAuth>
    <div className="space-y-8">
      <PageHeader
        title={team.name}
        subtitle={`${team.club} &middot; ${team.division} - your live team view`}
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Squad Size" value={players.length} />
        <StatCard label="Available" value={players.filter((p) => p.availability === "IN").length} />
        <StatCard label="Unavailable" value={players.filter((p) => p.availability === "OUT").length} />
        <StatCard label="Division" value={team.division} />
      </div>

      <section>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">
          Your squad list
        </h2>
        <TeamSquadTable players={players} />
      </section>
    </div>
    </RequireAuth>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 text-center shadow-sm">
      <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wide">{label}</p>
    </div>
  );
}
