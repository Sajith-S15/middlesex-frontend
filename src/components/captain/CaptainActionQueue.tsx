import Link from "next/link";
import type { Player } from "@/lib/types/player";
import type { ValidationItem } from "@/lib/mock/validationItems";

interface CaptainActionQueueProps {
  unknownAvailabilityPlayers: Player[];
  pendingValidationItems: ValidationItem[];
  missingProfileDataPlayers: Player[];
  inviteHealthMessage: string;
}

export function CaptainActionQueue({
  unknownAvailabilityPlayers,
  pendingValidationItems,
  missingProfileDataPlayers,
  inviteHealthMessage,
}: CaptainActionQueueProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Captain Action Queue</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Convert dashboard signals into next actions for this week.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Availability follow-up
          </p>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">{inviteHealthMessage}</p>
          <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-200">
            {unknownAvailabilityPlayers.length > 0 ? (
              unknownAvailabilityPlayers.map((player) => <li key={player.id}>{player.name}</li>)
            ) : (
              <li>All players have responded.</li>
            )}
          </ul>
          <Link href="/captain/availability" className="mt-4 inline-block text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:underline">
            Open availability board
          </Link>
        </article>

        <article className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Validation review</p>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{pendingValidationItems.length}</p>
          <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-200">
            {pendingValidationItems.slice(0, 3).map((item) => (
              <li key={item.id}>
                {item.playerName}: {item.type} update
              </li>
            ))}
            {pendingValidationItems.length === 0 && <li>No pending validation items.</li>}
          </ul>
          <Link
            href="/captain/validation-queue"
            className="mt-4 inline-block text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
          >
            Open validation queue
          </Link>
        </article>

        <article className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Profile completeness
          </p>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
            Missing Cricket DNA data can weaken lineup and training recommendations.
          </p>
          <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-200">
            {missingProfileDataPlayers.length > 0 ? (
              missingProfileDataPlayers.map((player) => <li key={player.id}>{player.name}</li>)
            ) : (
              <li>All squad profiles have baseline role data.</li>
            )}
          </ul>
          <Link href="/captain/squad-link" className="mt-4 inline-block text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:underline">
            Check squad invite link
          </Link>
        </article>
      </div>
    </section>
  );
}
