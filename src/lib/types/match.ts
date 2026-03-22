export interface OppositionTeam {
  name: string;
  topBatter?: string;
  topBatterAverage?: number;
  topBowler?: string;
  topBowlerEconomy?: number;
  recentForm?: string;
  players?: OppositionPlayer[];
}

export type OppositionPlayerRole = "Batter" | "Bowler" | "All-rounder" | "Wicket Keeper";

export interface OppositionPlayer {
  id: string;
  name: string;
  role: OppositionPlayerRole;
  // A single score used for ordering (mocked for now)
  performanceScore: number;
  // Keep this intentionally small: 1–2 key stats per role.
  stats?: {
    runs?: number;
    average?: number;
    wickets?: number;
    economy?: number;
  };
}

export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  date: string;
  time?: string;
  venue: string;
  result: string;
  season: string;
  division: string;
  opposition?: OppositionTeam;
  report?: string;
}
