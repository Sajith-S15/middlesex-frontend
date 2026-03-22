"use client";

import { useState } from "react";
import Link from "next/link";
import { Player } from "@/lib/types";

interface Props {
  players: Player[];
}

type FilterValue = "ALL" | "IN" | "OUT";

export function TeamSquadTable({ players }: Props) {
  const [filter, setFilter] = useState<FilterValue>("ALL");

  const filtered = filter === "ALL" ? players : players.filter((p) => p.availability === filter);

  const inCount = players.filter((p) => p.availability === "IN").length;
  const outCount = players.filter((p) => p.availability === "OUT").length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {inCount} available &middot; {outCount} unavailable &middot; {players.length} total
        </p>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as FilterValue)}
          className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300"
        >
          <option value="ALL">All Players</option>
          <option value="IN">Available (IN)</option>
          <option value="OUT">Unavailable (OUT)</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800 text-left text-slate-600 dark:text-slate-400">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium hidden sm:table-cell">Role</th>
              <th className="px-4 py-3 font-medium hidden md:table-cell">Batting</th>
              <th className="px-4 py-3 font-medium hidden md:table-cell">Bowling</th>
              <th className="px-4 py-3 font-medium text-center">Availability</th>
              <th className="px-4 py-3 font-medium text-right hidden sm:table-cell">Runs</th>
              <th className="px-4 py-3 font-medium text-right hidden sm:table-cell">Wkts</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((player) => (
              <tr
                key={player.id}
                className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/players/card/${player.id}`}
                    className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline"
                  >
                    {player.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400 hidden sm:table-cell">
                  {player.primaryRole}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400 hidden md:table-cell">
                  {player.battingStyle}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400 hidden md:table-cell">
                  {player.bowlingSubType ?? player.bowlingType}
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      player.availability === "IN"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300"
                        : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
                    }`}
                  >
                    {player.availability}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300 hidden sm:table-cell">
                  {player.metrics.runs}
                </td>
                <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300 hidden sm:table-cell">
                  {player.metrics.wickets}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  No players match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
