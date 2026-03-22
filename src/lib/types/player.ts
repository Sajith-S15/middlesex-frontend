export type BattingStyle = "Right Hand" | "Left Hand";

export type BowlingType = "Pace" | "Spin" | "None";

export type PrimaryRole = "Batter" | "Bowler" | "All-rounder" | "Wicket Keeper";
export type RoleCode = "BAT" | "BOWL" | "WK" | "AR";

export type AvailabilityStatus = "IN" | "OUT";

export type SubscriptionPlan = "Basic" | "Player Pass" | "Team Pro";

export interface PlayerMetrics {
  runs: number;
  wickets: number;
  matches: number;
  strikeRate: number;
  economy: number;
  boundaries: number;
  overs: number;
  average: number;
}

export interface PlayerRatings {
  aggression: number;
  consistency: number;
  clutch: number;
}

export interface PlayerBadge {
  id: string;
  label: string;
  description: string;
}

export interface Player {
  id: string;
  name: string;
  club: string;
  team: string;
  division: string;
  battingStyle: BattingStyle;
  bowlingType: BowlingType;
  bowlingSubType?: string;
  primaryRole: PrimaryRole;
  metrics: PlayerMetrics;
  ratings: PlayerRatings;
  badges: PlayerBadge[];
  availability: AvailabilityStatus;
  plan: SubscriptionPlan;
  avatarUrl?: string;
  lastMatchScore?: number;
  seasonRuns?: number;
  lastFiveInnings?: number[];
}

export interface TeamPerformanceKpis {
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  avgTeamScore: number;
  runRate: number;
  boundaryPct: number;
  dotBallPct: number;
  teamEconomy: number;
  bowlingStrikeRate: number;
  wicketsPerMatch: number;
  catches: number;
  stumpings: number;
  runOuts: number;
  last5Results: Array<"W" | "L" | "D">;
  momentum: "up" | "steady" | "down";
}
