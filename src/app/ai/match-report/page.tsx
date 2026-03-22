"use client";

import { useState } from "react";
import { getAllMatches, getMatchById } from "@/lib/mockDataClient";
import { PageHeader } from "@/components/common/PageHeader";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function MatchReportPage() {
  const matches = getAllMatches();
  const [selectedId, setSelectedId] = useState(matches[0]?.id ?? "");
  const [report, setReport] = useState<string | null>(null);

  function handleGenerate() {
    const match = getMatchById(selectedId);
    if (match?.report) {
      setReport(match.report);
    } else {
      setReport("No report available for this match yet.");
    }
  }

  return (
    <RequireAuth>
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title="Match Report Generator"
        subtitle="Pick a match and generate a polished report you can share with your team."
      />

      <div className="space-y-4">
        <div>
          <label htmlFor="match-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Select a match
          </label>
          <select
            id="match-select"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setReport(null);
            }}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {matches.map((m) => (
              <option key={m.id} value={m.id}>
                {m.homeTeam} vs {m.awayTeam} &mdash; {m.date}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleGenerate}
          className="w-full py-2.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors"
        >
          Generate report
        </button>
      </div>

      {report && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
            {getMatchById(selectedId)?.homeTeam} vs {getMatchById(selectedId)?.awayTeam}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            {getMatchById(selectedId)?.date} &middot; {getMatchById(selectedId)?.venue} &middot;{" "}
            <span className="font-medium">{getMatchById(selectedId)?.result}</span>
          </p>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{report}</p>
        </div>
      )}

      <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
        This is a preview using pre-written reports. In the full experience, your match reports will be generated in real time.
      </p>
    </div>
    </RequireAuth>
  );
}
