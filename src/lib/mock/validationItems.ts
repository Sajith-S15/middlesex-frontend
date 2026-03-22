export type ValidationStatus = "pending" | "approved" | "edited" | "rejected";

export interface ValidationItem {
  id: string;
  playerId: string;
  playerName: string;
  matchId: string;
  matchContext: string;
  type: "runs" | "wickets" | "other";
  originalValue: string | number;
  proposedValue: string | number;
  timestamp: string;
  status: ValidationStatus;
  notes?: string;
}

export const mockValidationItems: ValidationItem[] = [
  {
    id: "v1",
    playerId: "p1",
    playerName: "Jonathan Smith",
    matchId: "m1",
    matchContext: "vs Richmond CC 1st XI",
    type: "runs",
    originalValue: 75,
    proposedValue: 78,
    timestamp: "2024-07-15T18:30:00Z",
    status: "pending",
    notes: "I made 78 runs, not 75",
  },
  {
    id: "v2",
    playerId: "p2",
    playerName: "David Brown",
    matchId: "m1",
    matchContext: "vs Richmond CC 1st XI",
    type: "runs",
    originalValue: 42,
    proposedValue: 45,
    timestamp: "2024-07-15T19:00:00Z",
    status: "pending",
    notes: "Bowled 28 balls, hit 3 fours and 1 six",
  },
  {
    id: "v3",
    playerId: "p3",
    playerName: "James Wilson",
    matchId: "m1",
    matchContext: "vs Richmond CC 1st XI",
    type: "wickets",
    originalValue: 2,
    proposedValue: 3,
    timestamp: "2024-07-15T19:15:00Z",
    status: "pending",
    notes: "Took 3 for 28, not 2 for 28",
  },
  {
    id: "v4",
    playerId: "p5",
    playerName: "Marcus Taylor",
    matchId: "m4",
    matchContext: "vs Finchley CC 1st XI",
    type: "runs",
    originalValue: 48,
    proposedValue: 50,
    timestamp: "2024-08-10T20:00:00Z",
    status: "pending",
  },
];
