"use client";

import { useState } from "react";
import Link from "next/link";
import { RequireAuth } from "@/components/auth/RequireAuth";
import {
  mockValidationItems,
  type ValidationItem,
  type ValidationStatus,
} from "@/lib/mock/validationItems";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "?";
  const b = parts.length > 1 ? parts[parts.length - 1]?.[0] : "";
  return (a + b).toUpperCase();
}

function formatTimestamp(ts: string) {
  return new Date(ts).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatChange({ item }: { item: ValidationItem }) {
  const label = item.type === "runs" ? "Runs" : item.type === "wickets" ? "Wickets" : "Value";
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
        {label}
      </span>
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300">
        <span className="font-bold text-slate-800 dark:text-slate-100">{item.originalValue}</span>
        <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
        <span className="font-bold text-emerald-600 dark:text-emerald-400">{item.proposedValue}</span>
      </span>
    </div>
  );
}

function PendingRequestCard({
  item,
  onApprove,
  onReject,
}: {
  item: ValidationItem;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-800/80 shadow-sm overflow-hidden transition-shadow hover:shadow-md">
      {/* Card header */}
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
        <div className="flex items-start gap-3.5">
          {/* Avatar */}
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
            <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
              {getInitials(item.playerName)}
            </span>
          </div>
          {/* Name + context */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-50">{item.playerName}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{formatTimestamp(item.timestamp)}</p>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                {item.matchContext}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="px-5 py-4 space-y-3">
        <StatChange item={item} />
        {item.notes && (
          <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-relaxed border-l-2 border-slate-200 dark:border-slate-600 pl-3">
            &ldquo;{item.notes}&rdquo;
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="px-5 py-3.5 bg-slate-50/60 dark:bg-slate-900/20 border-t border-slate-100 dark:border-slate-700/50 flex items-center gap-2.5">
        <button
          onClick={() => onApprove(item.id)}
          className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold transition-colors min-h-[40px] flex items-center justify-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Approve
        </button>
        <button
          onClick={() => onReject(item.id)}
          className="flex-1 sm:flex-none px-5 py-2 rounded-xl border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 active:bg-rose-100 dark:active:bg-rose-900/40 text-xs font-bold transition-colors min-h-[40px] flex items-center justify-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Reject
        </button>
      </div>
    </div>
  );
}

function RequestsContent() {
  const [items, setItems] = useState<ValidationItem[]>(mockValidationItems);
  const [showHistory, setShowHistory] = useState(false);

  const pending = items.filter((i) => i.status === "pending");
  const processed = items.filter((i) => i.status !== "pending");

  function handleApprove(id: string) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: "approved" as ValidationStatus } : item))
    );
  }

  function handleReject(id: string) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: "rejected" as ValidationStatus } : item))
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">

        {/* Page Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/captain/team-dashboard"
              className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Captain Hub
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
              Player Requests
            </h1>
            {pending.length > 0 && (
              <span className="inline-flex items-center justify-center min-w-[26px] h-[26px] rounded-full bg-rose-500 text-white text-xs font-bold px-1.5">
                {pending.length}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Players can submit stat corrections after a match. Review and approve or reject each one.
          </p>
        </div>

        {/* Pending Requests */}
        {pending.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-800/80 shadow-sm p-12 flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <svg className="w-7 h-7 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-base font-bold text-slate-800 dark:text-slate-100">All caught up</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                No pending player requests right now.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {pending.map((item) => (
              <PendingRequestCard
                key={item.id}
                item={item}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            ))}
          </div>
        )}

        {/* History */}
        {processed.length > 0 && (
          <div className="space-y-3">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${showHistory ? "rotate-90" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              {showHistory ? "Hide" : "Show"} history ({processed.length})
            </button>

            {showHistory && (
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-800/80 shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/50">
                  <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    Processed
                  </p>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {processed.map((item) => (
                    <div key={item.id} className="px-5 py-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                            {getInitials(item.playerName)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                            {item.playerName}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500">
                            {item.type === "runs" ? "Runs" : "Wickets"}: {item.originalValue} → {item.proposedValue} · {item.matchContext}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${
                          item.status === "approved"
                            ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                            : "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300"
                        }`}
                      >
                        {item.status === "approved" ? "Approved" : "Rejected"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PlayerRequestsPage() {
  return (
    <RequireAuth allowedRoles={["Captain", "Club Owner"]}>
      <RequestsContent />
    </RequireAuth>
  );
}
