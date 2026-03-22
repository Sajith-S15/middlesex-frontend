"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { PageHeader } from "@/components/common/PageHeader";
import {
  NextMatchCard,
  AvailabilityToggle,
  OpponentAnalysis,
  OpponentStrategyAI,
  PerformanceSummary,
  PerformanceAIInsights,
  PerformanceAIChat,
  TeamMembersList,
  TeamInsights,
  TeamStrategyAI,
} from "@/components/player-hub";
import { mockPlayerHubData } from "@/lib/mock/playerHubData";
import { getPlayerById } from "@/lib/mockDataClient";

export default function PlayerHubPage() {
  return (
    <RequireAuth allowedRoles={["Player"]}>
      <PlayerHubContent />
    </RequireAuth>
  );
}

function PlayerHubContent() {
  const { user } = useAuth();
  const [playerData, setPlayerData] = useState(mockPlayerHubData);

  useEffect(() => {
    if (user?.playerId) {
      const player = getPlayerById(user.playerId);
      if (player) {
        setPlayerData((prev) => ({
          ...prev,
          player,
        }));
      }
    }
  }, [user?.playerId]);

  const isHome = playerData.nextFixture.homeTeam === playerData.player.team;
  const opponentName = playerData.nextFixture.opposition?.name || "Opposition";

  return (
    <div className="space-y-0">
      {/* Page header */}
      <PageHeader title="Match Preparation" subtitle="Your personal match prep center" />

      {/* Main content */}
      <div className="px-4 sm:px-6 lg:px-8 py-8 space-y-12 max-w-7xl mx-auto">
        {/* 1. NEXT MATCH CARD (Hero) */}
        <section>
          <NextMatchCard match={playerData.nextFixture} isHome={isHome} />
        </section>

        {/* 2. AVAILABILITY TOGGLE */}
        <section>
          <AvailabilityToggle matchId={playerData.nextFixture.id} />
        </section>

        {/* 3 & 4. TWO-COLUMN: OPPONENT ANALYSIS + PERSONAL PERFORMANCE */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left column: Opponent Analysis */}
          <div className="space-y-5">
            <OpponentAnalysis
              topBatter={playerData.opponent.topPerformer}
              topBowler={playerData.opponent.topBowler}
            />
            <OpponentStrategyAI
              opponentName={opponentName}
              topBatterName={playerData.opponent.topPerformer?.name}
              topBowlerName={playerData.opponent.topBowler?.name}
              quickQuestions={mockPlayerHubData.aiResponses.opponentStrategyQuestions}
            />
          </div>

          {/* Right column: Personal Performance */}
          <div className="space-y-5">
            <PerformanceSummary last5Matches={playerData.performanceData.last5Matches} />
            <PerformanceAIInsights insight={mockPlayerHubData.aiResponses.performanceInsights} />
            <PerformanceAIChat
              playerName={playerData.player.name}
              quickQuestions={mockPlayerHubData.aiResponses.performanceInsightsQuestions}
            />
          </div>
        </section>

        {/* 5. TEAM MEMBERS */}
        <section>
          <TeamMembersList members={playerData.team.members} />
        </section>

        {/* 6. TEAM INSIGHTS */}
        <section>
          <TeamInsights analytics={playerData.team.analytics} />
        </section>

        {/* 7. TEAM STRATEGY AI */}
        <section>
          <TeamStrategyAI
            teamName={playerData.player.team}
            opponentName={opponentName}
            quickQuestions={mockPlayerHubData.aiResponses.teamStrategyQuestions}
          />
        </section>

        {/* Footer spacer */}
        <div className="pb-8" />
      </div>
    </div>
  );
}
