interface CaptainReadinessCardsProps {
  inCount: number;
  outCount: number;
  unknownCount: number;
  readinessPct: number;
  pendingValidationCount: number;
  inviteHealthLabel: string;
  recentJoinActivityLabel: string;
}

function StatCard({
  label,
  value,
  subLabel,
  tone,
}: {
  label: string;
  value: string | number;
  subLabel: string;
  tone: "emerald" | "rose" | "amber" | "blue";
}) {
  const toneClasses =
    tone === "emerald"
      ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/20"
      : tone === "rose"
        ? "border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/20"
        : tone === "amber"
          ? "border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20"
          : "border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/20";

  return (
    <article className={`rounded-xl border p-4 ${toneClasses}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{subLabel}</p>
    </article>
  );
}

export function CaptainReadinessCards({
  inCount,
  outCount,
  unknownCount,
  readinessPct,
  pendingValidationCount,
  inviteHealthLabel,
  recentJoinActivityLabel,
}: CaptainReadinessCardsProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Match Readiness Overview</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Fast operational scan for availability, validation, and readiness.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Confirmed available" value={inCount} subLabel="Players marked IN" tone="emerald" />
        <StatCard label="Unavailable" value={outCount} subLabel="Players marked OUT" tone="rose" />
        <StatCard label="No response" value={unknownCount} subLabel="Still unknown" tone="amber" />
        <StatCard label="Squad readiness" value={`${readinessPct}%`} subLabel="Availability confidence" tone="blue" />
        <StatCard
          label="Pending validations"
          value={pendingValidationCount}
          subLabel="Items waiting captain review"
          tone="amber"
        />
        <article className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Team activity</p>
          <div className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
            <p>
              Invite health: <span className="font-semibold">{inviteHealthLabel}</span>
            </p>
            <p>
              Join activity: <span className="font-semibold">{recentJoinActivityLabel}</span>
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
