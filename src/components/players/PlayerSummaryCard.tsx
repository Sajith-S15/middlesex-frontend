import { Player } from "@/lib/types";

interface Props {
  player: Player;
  variant?: "full" | "compact";
}

const planColors: Record<string, string> = {
  Basic: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300",
  "Player Pass": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300",
  "Team Pro": "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
};

export function PlayerSummaryCard({ player, variant = "full" }: Props) {
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {variant === "full" ? (
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{player.name}</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {player.club} &middot; {player.team} &middot; {player.division}
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Profile details</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              {player.club} &middot; {player.team}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{player.division}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
            {player.primaryRole}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-300">
            {player.battingStyle}
          </span>
          {player.bowlingType !== "None" && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
              {player.bowlingSubType ?? player.bowlingType}
            </span>
          )}
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${planColors[player.plan] ?? planColors.Basic}`}>
            {player.plan}
          </span>
        </div>
      </div>
    </div>
  );
}
