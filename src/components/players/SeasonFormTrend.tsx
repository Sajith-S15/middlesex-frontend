"use client";

import { useMemo } from "react";

export function SeasonFormTrend({ values }: { values: number[] }) {
  const safeValues = values.filter((v) => typeof v === "number" && Number.isFinite(v));
  const series = safeValues.length > 0 ? safeValues : [0, 0, 0, 0, 0];

  const { direction, coachNote } = useMemo(() => {
    const first = series[0] ?? 0;
    const last = series[series.length - 1] ?? 0;
    const delta = last - first;

    if (delta > 3) {
      return {
        direction: "up" as const,
        coachNote:
          "Momentum is building. Keep your first-12-balls plan simple, then open up once you’re set.",
      };
    }

    if (delta < -3) {
      return {
        direction: "down" as const,
        coachNote:
          "Form dip detected. Focus on a steady start and avoid forced drives until you find your timing.",
      };
    }

    return {
      direction: "flat" as const,
      coachNote:
        "Steady output. Lean into consistency: repeat the same early routine and build from there.",
    };
  }, [series]);

  const stats = useMemo(() => {
    const sum = series.reduce((acc, v) => acc + v, 0);
    const avg = sum / Math.max(1, series.length);
    const bestValue = Math.max(...series);
    const bestIndex = series.findIndex((v) => v === bestValue);
    const lastValue = series[series.length - 1] ?? 0;

    return {
      sum,
      avg,
      bestValue,
      bestIndex,
      lastValue,
    };
  }, [series]);

  const color = direction === "up" ? "emerald" : direction === "down" ? "rose" : "amber";

  const chart = useMemo(() => {
    const width = 420;
    const height = 110;
    const padX = 18;
    const padY = 14;

    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || 1;

    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const n = series.length;

    const points = series.map((v, i) => {
      const x = padX + (n === 1 ? innerW / 2 : (innerW * i) / (n - 1));
      const t = (v - min) / span; // 0..1
      const y = padY + (1 - t) * innerH;
      return { x, y };
    });

    const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

    const areaPath =
      points.length > 0
        ? `${path} L ${points[points.length - 1]?.x ?? 0} ${height - padY} L ${points[0]?.x ?? 0} ${
            height - padY
          } Z`
        : "";

    return { width, height, points, path, areaPath };
  }, [series]);

  const chipClasses =
    color === "emerald"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
      : color === "rose"
        ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 border-rose-200 dark:border-rose-800"
        : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800";

  const lineClasses =
    color === "emerald"
      ? "stroke-emerald-600 dark:stroke-emerald-300"
      : color === "rose"
        ? "stroke-rose-600 dark:stroke-rose-300"
        : "stroke-amber-600 dark:stroke-amber-300";

  const dotFillClasses =
    color === "emerald"
      ? "fill-emerald-600 dark:fill-emerald-300"
      : color === "rose"
        ? "fill-rose-600 dark:fill-rose-300"
        : "fill-amber-600 dark:fill-amber-300";

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/30 p-5 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
            Form trend
          </p>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Runs over your last 5 innings</h4>
        </div>
        <span className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold ${chipClasses}`}>
          {direction === "up" ? "Momentum up" : direction === "down" ? "In a dip" : "Steady form"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200">
          Avg: {stats.avg.toFixed(1)}
        </span>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200">
          Best: {stats.bestValue} (Innings {stats.bestIndex + 1})
        </span>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200">
          Last: {stats.lastValue}
        </span>
      </div>

      <div className="relative">
        <div className="sr-only">
          Last 5 innings runs: {series.join(", ")}. Trend: {direction}.
        </div>

        <svg
          className="w-full h-[86px]"
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          role="img"
          aria-label={`Last 5 innings runs: ${series.join(", ")}. Trend: ${direction}.`}
        >
          {/* Baseline */}
          <line
            x1={chart.points[0]?.x ?? 0}
            y1={chart.height - 14}
            x2={chart.points[chart.points.length - 1]?.x ?? chart.width}
            y2={chart.height - 14}
            stroke="rgba(100,116,139,0.25)"
            strokeWidth={1}
          />

          {/* Subtle filled area for premium feel */}
          {chart.areaPath ? (
            <path d={chart.areaPath} className={`${lineClasses} opacity-20`} fill="none" stroke="none" />
          ) : null}

          {/* Main line */}
          <path d={chart.path} fill="none" strokeWidth={3} className={lineClasses} />

          {/* Gridlines */}
          {[0.25, 0.5, 0.75].map((t) => {
            const y = 14 + (chart.height - 28) * t;
            return (
              <line
                key={t}
                x1={18}
                x2={chart.width - 18}
                y1={y}
                y2={y}
                stroke="rgba(148,163,184,0.18)"
                strokeWidth={1}
              />
            );
          })}

          {chart.points.map((p, i) => (
            <g key={`${p.x}-${p.y}-${i}`}>
              <title>{`Innings ${i + 1}: ${series[i] ?? 0} runs`}</title>
              <circle cx={p.x} cy={p.y} r={5} className={dotFillClasses} />
              <circle cx={p.x} cy={p.y} r={3} fill="none" strokeWidth={2} className={lineClasses} />
              {/* Value label */}
              <text
                x={p.x}
                y={p.y - 10}
                textAnchor="middle"
                fontSize={10}
                fontWeight={700}
                fill="rgba(30,41,59,0.9)"
              >
                {series[i] ?? 0}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{coachNote}</p>
    </div>
  );
}

