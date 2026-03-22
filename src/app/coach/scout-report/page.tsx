"use client";

import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { mockPlayers } from "@/lib/mock/players";

export default function ScoutReportPage() {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(mockPlayers[0]?.id ?? "");

  const selectedPlayer = mockPlayers.find((p) => p.id === selectedPlayerId) ?? mockPlayers[0];

  // Simple mocked "division above" averages for comparison
  const divisionAboveAverages = {
    runs: 900,
    wickets: 25,
    average: 35,
    strikeRate: 80,
  };

  const diff = {
    runs: selectedPlayer.metrics.runs - divisionAboveAverages.runs,
    wickets: selectedPlayer.metrics.wickets - divisionAboveAverages.wickets,
    average: selectedPlayer.metrics.average - divisionAboveAverages.average,
    strikeRate: selectedPlayer.metrics.strikeRate - divisionAboveAverages.strikeRate,
  };

  const formatDiff = (value: number) =>
    `${value > 0 ? "+" : ""}${value.toFixed(1)}`;

  return (
    <RequireAuth allowedRoles={["Captain", "Club Owner", "Scouter"]}>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <PageHeader
          title="Scout Report"
          subtitle="Compare any player against a typical performer from the division above."
        />

        <div className="space-y-6">
          {/* Player selector */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <label
              htmlFor="player-select"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2"
            >
              Choose a player to review
            </label>
            <select
              id="player-select"
              value={selectedPlayerId}
              onChange={(e) => setSelectedPlayerId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {mockPlayers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.primaryRole}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              This currently uses mock data, but the layout matches the future AI-powered scout report.
            </p>
          </div>

          {/* Player summary */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {selectedPlayer.name}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {selectedPlayer.team} · {selectedPlayer.division}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium">
                  {selectedPlayer.primaryRole}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                  {selectedPlayer.battingStyle}
                </span>
                {selectedPlayer.bowlingType !== "None" && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                    {selectedPlayer.bowlingType}
                  </span>
                )}
              </div>
            </div>

            {/* Comparison grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 dark:bg-slate-900/40 rounded-lg p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                  Season overview
                </p>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-600 dark:text-slate-300">Runs</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">
                      {selectedPlayer.metrics.runs}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600 dark:text-slate-300">Wickets</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">
                      {selectedPlayer.metrics.wickets}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600 dark:text-slate-300">Average</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">
                      {selectedPlayer.metrics.average.toFixed(1)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600 dark:text-slate-300">Strike rate</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">
                      {selectedPlayer.metrics.strikeRate.toFixed(1)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4">
                <p className="text-xs text-emerald-700 dark:text-emerald-300 uppercase tracking-wide mb-2">
                  Versus division above (demo)
                </p>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between items-baseline">
                    <dt className="text-slate-700 dark:text-slate-200">Runs</dt>
                    <dd className="text-right">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {selectedPlayer.metrics.runs}
                        <span className="mx-1 text-xs text-slate-500">vs</span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {divisionAboveAverages.runs}
                        </span>
                      </div>
                      <p
                        className={`text-xs ${
                          diff.runs >= 0
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-red-600 dark:text-red-300"
                        }`}
                      >
                        {diff.runs >= 0 ? "Above" : "Below"} division: {formatDiff(diff.runs)}
                      </p>
                    </dd>
                  </div>

                  <div className="flex justify-between items-baseline">
                    <dt className="text-slate-700 dark:text-slate-200">Wickets</dt>
                    <dd className="text-right">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {selectedPlayer.metrics.wickets}
                        <span className="mx-1 text-xs text-slate-500">vs</span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {divisionAboveAverages.wickets}
                        </span>
                      </div>
                      <p
                        className={`text-xs ${
                          diff.wickets >= 0
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-red-600 dark:text-red-300"
                        }`}
                      >
                        {diff.wickets >= 0 ? "Above" : "Below"} division: {formatDiff(diff.wickets)}
                      </p>
                    </dd>
                  </div>

                  <div className="flex justify-between items-baseline">
                    <dt className="text-slate-700 dark:text-slate-200">Average</dt>
                    <dd className="text-right">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {selectedPlayer.metrics.average.toFixed(1)}
                        <span className="mx-1 text-xs text-slate-500">vs</span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {divisionAboveAverages.average.toFixed(1)}
                        </span>
                      </div>
                      <p
                        className={`text-xs ${
                          diff.average >= 0
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-red-600 dark:text-red-300"
                        }`}
                      >
                        {diff.average >= 0 ? "Above" : "Below"} division: {formatDiff(diff.average)}
                      </p>
                    </dd>
                  </div>

                  <div className="flex justify-between items-baseline">
                    <dt className="text-slate-700 dark:text-slate-200">Strike rate</dt>
                    <dd className="text-right">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {selectedPlayer.metrics.strikeRate.toFixed(1)}
                        <span className="mx-1 text-xs text-slate-500">vs</span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {divisionAboveAverages.strikeRate.toFixed(1)}
                        </span>
                      </div>
                      <p
                        className={`text-xs ${
                          diff.strikeRate >= 0
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-red-600 dark:text-red-300"
                        }`}
                      >
                        {diff.strikeRate >= 0 ? "Above" : "Below"} division:{" "}
                        {formatDiff(diff.strikeRate)}
                      </p>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              In a future version, this view will use real league data and AI-generated notes for your coaching decisions.
            </p>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}

