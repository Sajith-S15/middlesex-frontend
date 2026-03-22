"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { mockTeams } from "@/lib/mock/teams";

interface RecentJoin {
  id: string;
  playerName: string;
  joinedDate: string;
}

function SquadLinkContent() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  if (!user) {
    return null;
  }

  // Get the user's team
  const userTeam = mockTeams.find((t) => t.id === user.teamId);
  if (!userTeam) {
    return (
      <div className="w-full py-4">
        <div className="surface-card border-amber-200/80 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 p-6">
          <p className="text-amber-800 dark:text-amber-200">Team not found.</p>
        </div>
      </div>
    );
  }

  // Generate a slug from team name
  const teamSlug = userTeam.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  const squadLink = `https://app.middlesexhub.com/join/${teamSlug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(squadLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Mock recent joins
  const recentJoins: RecentJoin[] = [
    {
      id: "rj1",
      playerName: "Ravi Patel",
      joinedDate: "2024-06-15",
    },
    {
      id: "rj2",
      playerName: "Marcus Taylor",
      joinedDate: "2024-06-10",
    },
    {
      id: "rj3",
      playerName: "Oliver Hughes",
      joinedDate: "2024-06-05",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 mb-2">Squad Link</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">Share this link with your players. When they sign up using it, they'll be added to your squad.</p>
        </div>

        {/* Main Squad Link Card */}
        <div className="surface-card p-6 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Invite Link</h2>

          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/80 dark:from-emerald-950/25 dark:to-emerald-900/20 border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl p-6 mb-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.658 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              <p className="font-bold text-emerald-700 dark:text-emerald-300">Your Squad Invite Link</p>
            </div>

            <div className="bg-white/90 dark:bg-slate-900/50 rounded-xl p-4 mb-4 border border-emerald-200/70 dark:border-emerald-700/60">
              <p className="font-mono text-sm text-slate-700 dark:text-slate-300 break-all">{squadLink}</p>
            </div>

            <button
              onClick={handleCopyLink}
              className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
                copied
                  ? "bg-emerald-600 dark:bg-emerald-700 text-white"
                  : "bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white"
              }`}
            >
              {copied ? "✓ Copied to Clipboard" : "Copy Link"}
            </button>
          </div>

          <div className="bg-blue-50/90 dark:bg-blue-950/25 border border-blue-200/80 dark:border-blue-800/60 rounded-xl p-4">
            <h3 className="font-bold text-blue-700 dark:text-blue-300 mb-2">How it works</h3>
            <ol className="text-sm text-blue-600 dark:text-blue-400 space-y-2">
              <li>
                <span className="font-bold">1.</span> Share this link with your players
              </li>
              <li>
                <span className="font-bold">2.</span> When they click the link and sign up, they'll be pre-linked to your squad
              </li>
              <li>
                <span className="font-bold">3.</span> You'll see them appear in your squad list automatically
              </li>
            </ol>
          </div>
        </div>

        {/* Recent Joins */}
        <div className="surface-card p-6 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Recent Squad Joins</h2>

          {recentJoins.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-600 dark:text-slate-400 mb-2">No recent joins yet</p>
              <p className="text-sm text-slate-500 dark:text-slate-500">Players who use your link will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentJoins.map((join) => (
                <div key={join.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{join.playerName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-500">
                        Joined {new Date(join.joinedDate).toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Added</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              <span className="font-bold">{recentJoins.length}</span> players have joined your squad via this link
            </p>
          </div>
        </div>

        {/* Social Share Hint */}
        <div className="mt-8 bg-purple-50/90 dark:bg-purple-950/25 border border-purple-200/80 dark:border-purple-800/60 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-purple-700 dark:text-purple-300 mb-3">Share on WhatsApp</h3>
          <p className="text-sm text-purple-600 dark:text-purple-400 mb-4">
            Copy the link above and paste it in your WhatsApp group to quickly onboard your team members to the platform.
          </p>
          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-600 text-white font-semibold rounded-lg transition-colors text-sm"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.272-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-5.031 1.378c-3.055 2.047-5.044 5.522-5.044 9.051 0 3.364 1.544 6.571 4.236 8.628l-.6 2.182 2.367-1.568c2.134 1.301 4.68 1.987 7.352 1.987 5.338 0 9.852-3.476 9.852-8.584 0-4.895-4.514-8.584-9.852-8.584z" />
            </svg>
            Copy for WhatsApp
          </button>
        </div>
    </div>
  );
}

export default function SquadLink() {
  return (
    <RequireAuth allowedRoles={["Captain", "Club Owner"]}>
      <SquadLinkContent />
    </RequireAuth>
  );
}
