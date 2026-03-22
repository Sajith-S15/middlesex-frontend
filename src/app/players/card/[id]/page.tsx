import { getAllPlayers, getPlayerById } from "@/lib/mockDataClient";
import { PlayerFifaCard } from "@/components/players/PlayerFifaCard";
import { PlayerMetricsGrid } from "@/components/players/PlayerMetricsGrid";
import { PlayerBadges } from "@/components/players/PlayerBadges";
import { PageHeader } from "@/components/common/PageHeader";
import { RequireAuth } from "@/components/auth/RequireAuth";
import Link from "next/link";

export function generateStaticParams() {
  return getAllPlayers().map((p) => ({ id: p.id }));
}

export default function PlayerCardPage({ params }: { params: { id: string } }) {
  const player = getPlayerById(params.id);

  return (
    <RequireAuth>
  {!player ? (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Player not found</h1>
        <Link href="/players/dashboard" className="mt-4 inline-block text-emerald-600 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    ) : (
    <div className="space-y-8">
      <PageHeader
        title={player.name}
        subtitle={`${player.club} &middot; ${player.division}`}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <PlayerFifaCard player={player} showProfileDetails showBadges />

        <div className="space-y-6">
          <section>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-3">
              Player Details
            </h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Role</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">{player.primaryRole}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Batting</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">{player.battingStyle}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Bowling</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">{player.bowlingSubType ?? player.bowlingType}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Availability</dt>
                <dd className={`font-medium ${player.availability === "IN" ? "text-emerald-600" : "text-red-500"}`}>
                  {player.availability}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Plan</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">{player.plan}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Team</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">{player.team}</dd>
              </div>
            </dl>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-3">
              Badges
            </h2>
            <PlayerBadges badges={player.badges} />
          </section>
        </div>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">
          Full Season Metrics
        </h2>
        <PlayerMetricsGrid metrics={player.metrics} />
      </section>

      <Link href="/players/dashboard" className="inline-block text-emerald-600 hover:underline text-sm">
        &larr; Back to Dashboard
      </Link>
    </div>
    )}
    </RequireAuth>
  );
}
