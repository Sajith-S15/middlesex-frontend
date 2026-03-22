import Link from "next/link";
import { Player } from "@/lib/types";
import { getAvatarDataUri } from "@/lib/avatar";
import { useMemo } from "react";

interface Props {
  player: Player;
  linkable?: boolean;
  showProfileDetails?: boolean;
  showBadges?: boolean;
}

function Icon({
  name,
  className = "h-4 w-4",
}: {
  name: "bat" | "ball" | "shield" | "bolt" | "arrows";
  className?: string;
}) {
  if (name === "bat") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M20.3 3.7c-1.7-1.7-5 .2-7.5 2.7l-2 2a4 4 0 0 0-1.1 3.7l-6 6a1 1 0 0 0 1.4 1.4l6-6A4 4 0 0 0 15 13l2-2c2.5-2.5 4.4-5.8 2.7-7.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === "ball") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M8.5 7.5c1.4 1.4 1.4 7.6 0 9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M15.5 7.5c-1.4 1.4-1.4 7.6 0 9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (name === "bolt") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M13 2 4 14h7l-1 8 10-14h-7l0-6Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === "arrows") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M7 7h7V4l6 6-6 6v-3H7V7Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M17 17H10v3l-6-6 6-6v3h7v6Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 2 20 6v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RatingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 min-w-[110px] whitespace-nowrap tracking-wide">
        {label}
      </span>
      <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald-500"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-sm font-bold text-slate-800 dark:text-slate-200 w-8 text-right">
        {value}
      </span>
    </div>
  );
}

function clamp(min: number, max: number, v: number) {
  return Math.max(min, Math.min(max, v));
}

function toPct(v: number, inMin: number, inMax: number) {
  if (inMax - inMin === 0) return 0;
  return clamp(0, 100, ((v - inMin) / (inMax - inMin)) * 100);
}

function mean(values: number[]) {
  if (values.length === 0) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

function stdDev(values: number[]) {
  if (values.length <= 1) return 0;
  const m = mean(values);
  const variance = values.reduce((acc, v) => acc + Math.pow(v - m, 2), 0) / values.length;
  return Math.sqrt(variance);
}

function computeRoleAwareRatings(player: Player): {
  intent: number;
  reliability: number;
  composure: number;
  basis: { intent: string; reliability: string; composure: string };
} {
  const series = (player.lastFiveInnings ?? [0, 0, 0, 0, 0]).filter((v) => typeof v === "number" && Number.isFinite(v));
  const last = series[series.length - 1] ?? 0;
  const m = mean(series);
  const sd = stdDev(series);

  // Normalisation ranges are pragmatic for the mock inputs we have today.
  const volatilityInverse = clamp(0, 100, 100 - toPct(sd, 0, 40));

  const batterIntent = 0.65 * toPct(player.metrics.strikeRate, 40, 130) + 0.35 * toPct(player.metrics.boundaries, 20, 200);
  const batterReliability = 0.6 * toPct(player.metrics.average, 10, 60) + 0.4 * volatilityInverse;
  const batterComposure = clamp(0, 100, 50 + ((last - m) / Math.max(1, Math.abs(m))) * 35);

  const economyIntent = clamp(0, 100, toPct(6 - player.metrics.economy, 0, 4)); // lower economy is better
  const bowlerIntent = 0.6 * toPct(player.metrics.wickets, 0, 40) + 0.4 * economyIntent;
  const bowlerReliability = 0.6 * economyIntent + 0.4 * volatilityInverse;
  const bowlerComposure = batterComposure; // same last-vs-mean approach on the last-5 impact

  if (player.primaryRole === "Bowler") {
    return {
      intent: Math.round(bowlerIntent),
      reliability: Math.round(bowlerReliability),
      composure: Math.round(bowlerComposure),
      basis: {
        intent: "Derived from wickets and economy (mock).",
        reliability: "Derived from economy and low last-5 volatility (mock).",
        composure: "Derived from last-innings impact vs your recent mean (mock).",
      },
    };
  }

  if (player.primaryRole === "All-rounder") {
    return {
      intent: Math.round((batterIntent + bowlerIntent) / 2),
      reliability: Math.round((batterReliability + bowlerReliability) / 2),
      composure: Math.round((batterComposure + bowlerComposure) / 2),
      basis: {
        intent: "Blend of batting and bowling inputs (mock).",
        reliability: "Blend of average/economy plus low volatility (mock).",
        composure: "Last-innings impact relative to recent mean (mock).",
      },
    };
  }

  // Batter + Wicket Keeper
  return {
    intent: Math.round(batterIntent),
    reliability: Math.round(batterReliability),
    composure: Math.round(batterComposure),
    basis: {
      intent: "Derived from strike rate and boundary frequency (mock).",
      reliability: "Derived from season average and low last-5 volatility (mock).",
      composure: "Derived from last-innings impact vs your recent mean (mock).",
    },
  };
}

export function PlayerFifaCard({
  player,
  linkable = false,
  showProfileDetails = true,
  showBadges = true,
}: Props) {
  const avatarSrc = player.avatarUrl ?? getAvatarDataUri(player.name);
  const visibleBadges = player.badges.slice(0, 3);
  const remainingBadges = Math.max(0, player.badges.length - visibleBadges.length);

  const ratings = useMemo(() => computeRoleAwareRatings(player), [player]);

  const highlights = (() => {
    if (player.primaryRole === "Bowler") {
      return [
        { label: "Wkts", value: String(player.metrics.wickets) },
        { label: "Econ", value: player.metrics.economy ? player.metrics.economy.toFixed(1) : "—" },
        { label: "Overs", value: String(player.metrics.overs) },
      ];
    }
    if (player.primaryRole === "All-rounder") {
      return [
        { label: "Runs", value: String(player.metrics.runs) },
        { label: "Wkts", value: String(player.metrics.wickets) },
        { label: "SR", value: player.metrics.strikeRate.toFixed(1) },
      ];
    }
    return [
      { label: "Runs", value: String(player.metrics.runs) },
      { label: "Avg", value: player.metrics.average.toFixed(1) },
      { label: "SR", value: player.metrics.strikeRate.toFixed(1) },
    ];
  })();

  const roleIcon: "bat" | "ball" | "arrows" | "shield" =
    player.primaryRole === "Bowler"
      ? "ball"
      : player.primaryRole === "All-rounder"
        ? "arrows"
        : player.primaryRole === "Wicket Keeper"
          ? "shield"
          : "bat";

  const content = (
    <div className="w-full max-w-xs mx-auto rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-gradient-to-b from-emerald-50 to-white dark:from-slate-800 dark:to-slate-900 shadow-lg overflow-hidden">
      <div className="relative bg-emerald-600 dark:bg-emerald-700 px-4 pt-4 pb-10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-emerald-50">
            <Icon name={roleIcon} className="h-4 w-4 opacity-95" />
            <p className="text-xs font-semibold uppercase tracking-wider">{player.primaryRole}</p>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 text-emerald-50 border border-white/20">
            {player.plan}
          </span>
        </div>

        <div className="absolute left-1/2 -bottom-8 -translate-x-1/2">
          <div className="h-16 w-16 rounded-2xl bg-white/20 border border-white/30 shadow-md overflow-hidden">
            <img
              src={avatarSrc}
              alt={`${player.name} profile photo`}
              className="h-full w-full object-cover"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      <div className="p-5 pt-10 space-y-4">
        <div className="text-center">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{player.name}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {player.club} &middot; {player.division}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {player.battingStyle}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          {highlights.map((h) => (
            <div key={h.label}>
              <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{h.value}</p>
              <p className="text-[10px] text-slate-500 uppercase">{h.label}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2.5">
          <div title={ratings.basis.intent} className="focus:outline-none">
            <RatingBar label="Aggression" value={ratings.intent} />
          </div>
          <div title={ratings.basis.reliability} className="focus:outline-none">
            <RatingBar label="Consistency" value={ratings.reliability} />
          </div>
          <div title={ratings.basis.composure} className="focus:outline-none">
            <RatingBar label="Clutch" value={ratings.composure} />
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Mock ratings are calculated from your season stats + last 5 innings impact.
          </p>
        </div>

        <div className="flex justify-center gap-2 pt-1">
          {player.bowlingType !== "None" && (
            <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
              <Icon name={player.bowlingType === "Pace" ? "bolt" : "ball"} className="h-3.5 w-3.5" />
              {player.bowlingSubType ?? player.bowlingType}
            </span>
          )}
        </div>

        {showProfileDetails && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/40 p-3">
            <dl className="grid grid-cols-1 gap-2 text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Bowling</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-200">
                  {player.bowlingType === "None" ? "—" : player.bowlingSubType ?? player.bowlingType}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {showBadges && (
          <div className="pt-1">
            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
              Badges
            </p>
            {player.badges.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">No badges yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {visibleBadges.map((badge) => (
                  <span
                    key={badge.id}
                    title={badge.description}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 text-[11px] font-semibold text-amber-800 dark:text-amber-300"
                  >
                    <span className="text-amber-600 dark:text-amber-400">★</span>
                    {badge.label}
                  </span>
                ))}
                {remainingBadges > 0 && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    +{remainingBadges} more
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {linkable && (
          <div className="flex items-center justify-center gap-2 pt-2 text-emerald-600 dark:text-emerald-400">
            <div className="h-7 w-7 rounded-full border border-emerald-400 dark:border-emerald-500 overflow-hidden flex-shrink-0">
              <img
                src={avatarSrc}
                alt={`${player.name}`}
                className="h-full w-full object-cover"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="text-xs font-medium">Tap to view</span>
          </div>
        )}
      </div>
    </div>
  );

  if (linkable) {
    return (
      <Link href={`/players/card/${player.id}`} className="block hover:scale-[1.02] transition-transform">
        {content}
      </Link>
    );
  }

  return content;
}
