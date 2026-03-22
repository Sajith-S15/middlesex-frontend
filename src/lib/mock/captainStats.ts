export interface CaptainStats {
  matchesCaptained: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  divisionAvgWinRate: number;
  xiFilledOnTime: number;
  xiFilledTotal: number;
  tossWinRate: number;
  avgScoreBattingFirst: number;
  avgScoreChasing: number;
  closestWinMargin: number;
  lastFiveResults: ("W" | "L" | "D")[];
  teamBattingAvgUnderCaptain: number;
  teamBattingAvgOverall: number;
  teamEconomyUnderCaptain: number;
  teamEconomyOverall: number;

  tossBatFirstWins: number;
  tossBatFirstTotal: number;
  tossBowlFirstWins: number;
  tossBowlFirstTotal: number;

  extendedResults: Array<{
    result: "W" | "L" | "D";
    opponent: string;
    date: string;
    margin?: string;
  }>;

  uniquePlayersUsed: number;
  totalSquadSize: number;
  mostPickedPlayers: Array<{
    name: string;
    matchesPlayed: number;
    role: string;
  }>;

  headToHead: Array<{
    opponent: string;
    wins: number;
    losses: number;
    draws: number;
  }>;

  aiInsights: {
    strongestTactics: string;
    nextMatch: string;
    decisionImprovement: string;
    squadManagement: string;
  };

  leadershipRatings: {
    tacticalEdge: number;
    decisionMaking: number;
    squadCommand: number;
  };

  sectionInsights: {
    statsHero: string;
    decisionImpact: string;
    squadUtilization: string;
    headToHead: string;
    formTimeline: string;
  };
}

export const mockCaptainStats: CaptainStats = {
  matchesCaptained: 12,
  wins: 8,
  losses: 3,
  draws: 1,
  winRate: 67,
  divisionAvgWinRate: 50,
  xiFilledOnTime: 10,
  xiFilledTotal: 12,
  tossWinRate: 58,
  avgScoreBattingFirst: 156,
  avgScoreChasing: 142,
  closestWinMargin: 4,
  lastFiveResults: ["W", "L", "W", "W", "D"],
  teamBattingAvgUnderCaptain: 38.2,
  teamBattingAvgOverall: 34.5,
  teamEconomyUnderCaptain: 4.1,
  teamEconomyOverall: 4.6,

  tossBatFirstWins: 5,
  tossBatFirstTotal: 7,
  tossBowlFirstWins: 3,
  tossBowlFirstTotal: 5,

  extendedResults: [
    { result: "W", opponent: "Richmond CC", date: "2024-07-15", margin: "4 wickets" },
    { result: "L", opponent: "Twickenham CC", date: "2024-07-22", margin: "28 runs" },
    { result: "D", opponent: "Hampstead CC", date: "2024-08-01" },
    { result: "W", opponent: "Finchley CC", date: "2024-08-10", margin: "62 runs" },
    { result: "W", opponent: "Brondesbury CC", date: "2024-08-17", margin: "3 wickets" },
    { result: "L", opponent: "Stanmore CC", date: "2024-08-24", margin: "15 runs" },
    { result: "W", opponent: "Shepherd's Bush CC", date: "2024-09-01", margin: "8 wickets" },
    { result: "W", opponent: "Acton CC", date: "2024-09-07", margin: "45 runs" },
    { result: "L", opponent: "Wembley CC", date: "2024-09-14", margin: "2 wickets" },
    { result: "W", opponent: "Harrow CC", date: "2024-09-21", margin: "6 wickets" },
    { result: "W", opponent: "Southgate CC", date: "2024-09-28", margin: "34 runs" },
    { result: "W", opponent: "Uxbridge CC", date: "2024-10-05", margin: "5 wickets" },
  ],

  uniquePlayersUsed: 18,
  totalSquadSize: 24,
  mostPickedPlayers: [
    { name: "Jonathan Smith", matchesPlayed: 12, role: "Batter" },
    { name: "James Wilson", matchesPlayed: 12, role: "Bowler" },
    { name: "Ravi Patel", matchesPlayed: 11, role: "All-rounder" },
    { name: "Oliver Hughes", matchesPlayed: 11, role: "Bowler" },
    { name: "Marcus Taylor", matchesPlayed: 10, role: "Wicket Keeper" },
  ],

  headToHead: [
    { opponent: "Richmond CC", wins: 2, losses: 1, draws: 0 },
    { opponent: "Twickenham CC", wins: 1, losses: 2, draws: 0 },
    { opponent: "Hampstead CC", wins: 1, losses: 0, draws: 1 },
    { opponent: "Finchley CC", wins: 3, losses: 0, draws: 0 },
  ],

  aiInsights: {
    strongestTactics:
      "Your bowling changes between overs 8-12 create consistent breakthroughs. Keep this pattern.",
    nextMatch:
      "Against a strong top-order batter, consider an aggressive field placement and early pace bowling to test technique.",
    decisionImprovement:
      "Your batting order in chasing games could be more aggressive. Consider promoting Ravi Patel to #4 when chasing 150+ to accelerate in the middle overs.",
    squadManagement:
      "You've used 18 of 24 squad members, showing healthy rotation. James Wilson and Jonathan Smith have played every match -- monitor workload for the final stretch.",
  },

  leadershipRatings: {
    tacticalEdge: 74,
    decisionMaking: 81,
    squadCommand: 68,
  },

  sectionInsights: {
    statsHero:
      "Your win rate is 17% above division average. Your biggest edge comes from bowling changes during overs 8-12.",
    decisionImpact:
      "You win 71% when batting first vs 60% bowling first. Consider electing to bat more often, especially on away grounds.",
    squadUtilization:
      "Your core 5 in every match builds consistency. Consider rotating your 6th bowler to manage workload heading into the final stretch.",
    headToHead:
      "You\u2019re unbeaten against Finchley (3-0). Focus prep energy on Twickenham where you trail 1-2.",
    formTimeline:
      "3 wins in last 4 matches shows building momentum. Avoid major XI changes while the current combination is delivering.",
  },
};
