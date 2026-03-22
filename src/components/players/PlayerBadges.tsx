import { PlayerBadge } from "@/lib/types";

interface Props {
  badges: PlayerBadge[];
}

export function PlayerBadges({ badges }: Props) {
  if (badges.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400 italic">
        No badges earned yet. Keep playing!
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      {badges.map((badge) => (
        <div
          key={badge.id}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800"
          title={badge.description}
        >
          <span className="text-amber-600 dark:text-amber-400 text-lg">&#9733;</span>
          <span className="text-sm font-medium text-amber-800 dark:text-amber-300">
            {badge.label}
          </span>
        </div>
      ))}
    </div>
  );
}
