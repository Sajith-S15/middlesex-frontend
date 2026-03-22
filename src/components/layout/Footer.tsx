import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-700/60 bg-white/60 dark:bg-slate-950/50 backdrop-blur-md py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Your Middlesex CricketHub
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Personalized analytics and insights for your cricket journey.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">
              Explore
            </h4>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link href="/" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                  Homepage
                </Link>
              </li>
              <li>
                <Link href="/#features" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#what-you-get" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                  What You Get
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                  Season Pass
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">
              Trust
            </h4>
            <ul className="space-y-1.5 text-sm">
              <li>
                <span className="text-slate-600 dark:text-slate-400">Privacy-first approach</span>
              </li>
              <li>
                <span className="text-slate-600 dark:text-slate-400">Transparent terms</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Built for Middlesex County Cricket League players and teams - Early access
          </p>
        </div>
      </div>
    </footer>
  );
}
