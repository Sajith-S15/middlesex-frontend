"use client";

interface PlayerStats {
  runs?: number;
  wickets?: number;
  average?: number;
  strikeRate?: number;
  economy?: number;
  matches?: number;
}

interface OpponentPlayer {
  id: string;
  name: string;
  role: string;
  stats: PlayerStats;
  recentForm: string;
}

interface OpponentAnalysisProps {
  topBatter?: OpponentPlayer;
  topBowler?: OpponentPlayer;
}

export function OpponentAnalysis({ topBatter, topBowler }: OpponentAnalysisProps) {
  const renderPlayerCard = (player: OpponentPlayer | undefined, type: "batter" | "bowler") => {
    if (!player) return null;

    const isBatter = type === "batter";

    return (
      <div className="p-6 rounded-lg border border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-semibold uppercase text-amber-700 dark:text-amber-300 tracking-wide mb-1">
              {isBatter ? "Top Batter" : "Top Bowler"}
            </p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {player.name}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{player.role}</p>
          </div>
          <div className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800">
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              {isBatter ? "BAT" : "BOWL"}
            </span>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t border-amber-200 dark:border-amber-800">
          {isBatter ? (
            <>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
                  Runs
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {player.stats.runs || 0}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
                  Average
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {player.stats.average?.toFixed(1) || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
                  Strike Rate
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {player.stats.strikeRate?.toFixed(1) || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
                  Matches
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {player.stats.matches || 0}
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
                  Wickets
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {player.stats.wickets || 0}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
                  Average
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {player.stats.average?.toFixed(1) || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
                  Economy
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {player.stats.economy?.toFixed(2) || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-1">
                  Matches
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {player.stats.matches || 0}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Recent form */}
        <div className="pt-4 border-t border-amber-200 dark:border-amber-800">
          <p className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wide mb-2">
            Recent form
          </p>
          <div className="flex gap-1.5">
            {player.recentForm.split(" ").map((result, idx) => (
              <div
                key={idx}
                className={`flex-1 h-8 rounded flex items-center justify-center text-xs font-bold text-white ${
                  result.includes("W") || (isBatter && result === "67")
                    ? "bg-emerald-500"
                    : result.includes("L")
                      ? "bg-rose-500"
                      : result.includes("D")
                        ? "bg-slate-400"
                        : "bg-amber-500"
                }`}
                title={result}
              >
                {result.charAt(0)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-50 tracking-tight mb-5">
          Opponent Threats
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {renderPlayerCard(topBatter, "batter")}
        {renderPlayerCard(topBowler, "bowler")}
      </div>
    </div>
  );
}
