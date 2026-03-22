import { mockPlayers, mockTeams, mockMatches } from "./mock";
import type { Player, Team, Match } from "./types";

export function getAllPlayers(): Player[] {
  return mockPlayers;
}

export function getPlayerById(id: string): Player | undefined {
  return mockPlayers.find((p) => p.id === id);
}

export function searchPlayersByName(query: string): Player[] {
  const q = query.toLowerCase();
  return mockPlayers.filter((p) => p.name.toLowerCase().includes(q));
}

export function getCurrentPlayer(): Player {
  return mockPlayers[0];
}

export function getAllTeams(): Team[] {
  return mockTeams;
}

export function getTeamById(id: string): Team | undefined {
  return mockTeams.find((t) => t.id === id);
}

export function getTeamPlayers(teamId: string): Player[] {
  const team = getTeamById(teamId);
  if (!team) return [];
  return team.playerIds
    .map((pid) => getPlayerById(pid))
    .filter((p): p is Player => p !== undefined);
}

export function getAllMatches(): Match[] {
  return mockMatches;
}

export function getMatchById(id: string): Match | undefined {
  return mockMatches.find((m) => m.id === id);
}
