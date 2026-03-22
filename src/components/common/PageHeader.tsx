interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Small uppercase label above the title (Captain-style “eyebrow”) */
  eyebrow?: string;
  /** Extra classes on the wrapper (default includes mb-8) */
  className?: string;
}

export function PageHeader({ title, subtitle, eyebrow, className }: PageHeaderProps) {
  return (
    <div className={`space-y-2 ${className ?? "mb-8"}`}>
      {eyebrow && (
        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          {eyebrow}
        </p>
      )}
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
