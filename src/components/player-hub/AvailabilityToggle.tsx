"use client";

import { useState, useEffect } from "react";

type AvailabilityStatus = "IN" | "OUT" | "UNKNOWN";

interface AvailabilityToggleProps {
  matchId: string;
  onStatusChange?: (status: AvailabilityStatus) => void;
}

export function AvailabilityToggle({ matchId, onStatusChange }: AvailabilityToggleProps) {
  const [status, setStatus] = useState<AvailabilityStatus>("UNKNOWN");

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(`availability-${matchId}`);
    if (saved && (saved === "IN" || saved === "OUT" || saved === "UNKNOWN")) {
      setStatus(saved as AvailabilityStatus);
    }
  }, [matchId]);

  // Save to localStorage and notify parent
  const handleStatusChange = (newStatus: AvailabilityStatus) => {
    setStatus(newStatus);
    localStorage.setItem(`availability-${matchId}`, newStatus);
    onStatusChange?.(newStatus);
  };

  const getStatusColor = (s: AvailabilityStatus) => {
    if (s === "IN") return "bg-emerald-600 text-white border-emerald-600";
    if (s === "OUT") return "bg-rose-600 text-white border-rose-600";
    return "bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600";
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">
          Availability
        </h3>
      </div>

      <div className="p-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-5">
        <div className="space-y-3">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Mark your availability for the upcoming match.
          </p>

          <div className="flex items-stretch gap-3">
            <button
              type="button"
              onClick={() => handleStatusChange("IN")}
              className={`flex-1 px-4 py-3 rounded-lg font-semibold text-sm transition-all duration-150 border-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900 ${
                status === "IN"
                  ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 shadow-sm"
                  : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 focus:ring-slate-400"
              }`}
              aria-pressed={status === "IN"}
            >
              ✓ Available
            </button>
            <button
              type="button"
              onClick={() => handleStatusChange("OUT")}
              className={`flex-1 px-4 py-3 rounded-lg font-semibold text-sm transition-all duration-150 border-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900 ${
                status === "OUT"
                  ? "bg-rose-600 text-white border-rose-600 hover:bg-rose-700 focus:ring-rose-500 shadow-sm"
                  : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 focus:ring-slate-400"
              }`}
              aria-pressed={status === "OUT"}
            >
              ✕ Unavailable
            </button>
          </div>
        </div>

        {/* Info text */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Your availability helps the captain manage squad planning. Note: The captain makes final XI selections.
          </p>
        </div>

        {/* Status indicator */}
        {status !== "UNKNOWN" && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/50">
              <div
                className={`w-2 h-2 rounded-full ${
                  status === "IN" ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {status === "IN"
                  ? "You're marked as available"
                  : "You're marked as unavailable"}
              </span>
            </div>
          </div>
        )}

        {/* Reset button */}
        {status !== "UNKNOWN" && (
          <button
            type="button"
            onClick={() => handleStatusChange("UNKNOWN")}
            className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            Clear selection
          </button>
        )}
      </div>
    </div>
  );
}
