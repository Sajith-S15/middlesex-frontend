import type { Match, OppositionPlayer } from "@/lib/types/match";
import type { Player, RoleCode } from "@/lib/types/player";
import type { Team } from "@/lib/types/team";
import type { ValidationItem } from "@/lib/mock/validationItems";

export interface CaptainDashboardData {
  team: Team;
  teamPlayers: Player[];
  nextFixture: Match | null;
  upcomingFixtures: Match[];
  availability: {
    inCount: number;
    outCount: number;
    unknownCount: number;
    readinessPct: number;
  };
  readiness: {
    pendingValidationCount: number;
    inviteHealthLabel: string;
    recentJoinActivityLabel: string;
  };
  selection: {
    availablePoolCount: number;
    roleCoverage: Record<RoleCode, number>;
    missingCriticalRoles: string[];
    inFormPlayers: Player[];
    keyAbsences: Player[];
    selectionConfidence: "High" | "Medium" | "Low";
  };
  teamPulse: {
    recentForm: Array<"W" | "L" | "D">;
    topContributors: {
      batter: Player | null;
      bowler: Player | null;
      wicketKeeper: Player | null;
      allRounder: Player | null;
    };
    battingStrengthPct: number;
    bowlingStrengthPct: number;
    fieldingDisciplineEstimatePct: number;
  };
  opposition: {
    opponentName: string | null;
    recentForm: string | null;
    topBatter: OppositionPlayer | null;
    topBowler: OppositionPlayer | null;
    strengthInsight: string;
    weaknessInsight: string;
  };
  actionQueue: {
    unknownAvailabilityPlayers: Player[];
    pendingValidationItems: ValidationItem[];
    missingProfileDataPlayers: Player[];
    inviteHealthMessage: string;
  };
}

export function buildCaptainDashboardData(args: {
  team: Team;
  teamPlayers: Player[];
  matches: Match[];
  validationItems: ValidationItem[];
}): CaptainDashboardData {
  const { team, teamPlayers, matches, validationItems } = args;

  const upcomingMatches = matches
    .filter((m) => m.result === "TBD" && (m.homeTeam === team.name || m.awayTeam === team.name))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const nextFixture = upcomingMatches[0] ?? null;

  const inPlayers = teamPlayers.filter((p) => p.availability === "IN");
  const outPlayers = teamPlayers.filter((p) => p.availability === "OUT");
  const unknownPlayers = teamPlayers.filter((p) => p.availability !== "IN" && p.availability !== "OUT");

  const squadSize = Math.max(1, teamPlayers.length);
  const readinessPct = Math.round((inPlayers.length / squadSize) * 100);

  const pendingValidationItems = validationItems.filter(
    (item) => item.status === "pending" && team.playerIds.includes(item.playerId)
  );

  const availablePool = inPlayers;
  const roleCoverage: Record<RoleCode, number> = {
    BAT: 0,
    BOWL: 0,
    WK: 0,
    AR: 0,
  };

  for (const player of availablePool) {
    const roleCode = mapRoleToCode(player.primaryRole);
    roleCoverage[roleCode] += 1;
  }

  const missingCriticalRoles: string[] = [];
  if (roleCoverage.BAT < 3) missingCriticalRoles.push("Batting depth");
  if (roleCoverage.BOWL < 3) missingCriticalRoles.push("Bowling depth");
  if (roleCoverage.WK < 1) missingCriticalRoles.push("Wicket keeper cover");
  if (roleCoverage.AR < 1) missingCriticalRoles.push("All-rounder flexibility");

  const inFormPlayers = [...inPlayers]
    .sort((a, b) => getFormScore(b) - getFormScore(a))
    .slice(0, 4);

  const keyAbsences = [...outPlayers]
    .sort((a, b) => getImpactScore(b) - getImpactScore(a))
    .slice(0, 3);

  const selectionConfidence = getSelectionConfidence({
    readinessPct,
    missingRoleCount: missingCriticalRoles.length,
    unknownCount: unknownPlayers.length,
  });

  const recentForm = matches
    .filter((m) => m.id.startsWith("m") && (m.homeTeam === team.name || m.awayTeam === team.name))
    .slice(-5)
    .map((m) => parseResultForTeam(m, team.name));

  const sameTeamPlayers = teamPlayers;
  const topContributors = {
    batter:
      [...sameTeamPlayers]
        .filter((p) => p.primaryRole === "Batter")
        .sort((a, b) => b.metrics.runs - a.metrics.runs)[0] ?? null,
    bowler:
      [...sameTeamPlayers]
        .filter((p) => p.primaryRole === "Bowler")
        .sort((a, b) => b.metrics.wickets - a.metrics.wickets)[0] ?? null,
    wicketKeeper:
      [...sameTeamPlayers]
        .filter((p) => p.primaryRole === "Wicket Keeper")
        .sort((a, b) => b.ratings.consistency - a.ratings.consistency)[0] ?? null,
    allRounder:
      [...sameTeamPlayers]
        .filter((p) => p.primaryRole === "All-rounder")
        .sort((a, b) => getImpactScore(b) - getImpactScore(a))[0] ?? null,
  };

  const battingStrengthPct = clampPct(
    average(
      sameTeamPlayers
        .filter((p) => p.primaryRole !== "Bowler")
        .map((p) => (p.metrics.runs / Math.max(1, p.metrics.matches)) * 4)
    )
  );
  const bowlingStrengthPct = clampPct(
    average(
      sameTeamPlayers
        .filter((p) => p.primaryRole !== "Batter")
        .map((p) => (p.metrics.wickets / Math.max(1, p.metrics.matches)) * 55)
    )
  );
  const fieldingDisciplineEstimatePct = clampPct(Math.round(55 + readinessPct * 0.25));

  const oppositionPlayers = nextFixture?.opposition?.players ?? [];
  const topBatter =
    [...oppositionPlayers]
      .filter((p) => p.role === "Batter" || p.role === "Wicket Keeper" || p.role === "All-rounder")
      .sort((a, b) => (b.stats?.runs ?? 0) - (a.stats?.runs ?? 0))[0] ?? null;
  const topBowler =
    [...oppositionPlayers]
      .filter((p) => p.role === "Bowler" || p.role === "All-rounder")
      .sort((a, b) => (b.stats?.wickets ?? 0) - (a.stats?.wickets ?? 0))[0] ?? null;

  const oppositionSignals = getOppositionSignals(oppositionPlayers);

  const missingProfileDataPlayers = teamPlayers.filter((p) => !p.bowlingType || !p.battingStyle || !p.primaryRole);

  return {
    team,
    teamPlayers,
    nextFixture,
    upcomingFixtures: upcomingMatches.slice(0, 5),
    availability: {
      inCount: inPlayers.length,
      outCount: outPlayers.length,
      unknownCount: unknownPlayers.length,
      readinessPct,
    },
    readiness: {
      pendingValidationCount: pendingValidationItems.length,
      inviteHealthLabel: unknownPlayers.length <= 1 ? "Healthy" : "Needs follow-up",
      recentJoinActivityLabel: teamPlayers.length >= 11 ? "Stable squad" : "Recruitment needed",
    },
    selection: {
      availablePoolCount: availablePool.length,
      roleCoverage,
      missingCriticalRoles,
      inFormPlayers,
      keyAbsences,
      selectionConfidence,
    },
    teamPulse: {
      recentForm,
      topContributors,
      battingStrengthPct,
      bowlingStrengthPct,
      fieldingDisciplineEstimatePct,
    },
    opposition: {
      opponentName: nextFixture ? getOpponentName(nextFixture, team.name) : null,
      recentForm: nextFixture?.opposition?.recentForm ?? null,
      topBatter,
      topBowler,
      strengthInsight: oppositionSignals.strengthInsight,
      weaknessInsight: oppositionSignals.weaknessInsight,
    },
    actionQueue: {
      unknownAvailabilityPlayers: unknownPlayers,
      pendingValidationItems,
      missingProfileDataPlayers,
      inviteHealthMessage:
        unknownPlayers.length === 0
          ? "All players have responded for the next fixture."
          : `${unknownPlayers.length} player${unknownPlayers.length > 1 ? "s" : ""} still need availability confirmation.`,
    },
  };
}

function mapRoleToCode(role: Player["primaryRole"]): RoleCode {
  if (role === "Batter") return "BAT";
  if (role === "Bowler") return "BOWL";
  if (role === "Wicket Keeper") return "WK";
  return "AR";
}

function getFormScore(player: Player): number {
  const recent = player.lastFiveInnings ?? [];
  if (recent.length === 0) return getImpactScore(player);
  return average(recent) + player.ratings.consistency * 0.4;
}

function getImpactScore(player: Player): number {
  return player.metrics.runs * 0.08 + player.metrics.wickets * 4 + player.ratings.consistency;
}

function getSelectionConfidence(args: {
  readinessPct: number;
  missingRoleCount: number;
  unknownCount: number;
}): "High" | "Medium" | "Low" {
  const { readinessPct, missingRoleCount, unknownCount } = args;
  if (readinessPct >= 75 && missingRoleCount <= 1 && unknownCount <= 1) return "High";
  if (readinessPct >= 55 && missingRoleCount <= 2 && unknownCount <= 2) return "Medium";
  return "Low";
}

function parseResultForTeam(match: Match, teamName: string): "W" | "L" | "D" {
  const result = match.result.toLowerCase();
  if (result.includes("draw")) return "D";
  const isTeamHome = match.homeTeam === teamName;
  const homeKey = match.homeTeam.split(" ")[0].toLowerCase();
  if (result.includes("won")) {
    if (result.includes(homeKey)) return isTeamHome ? "W" : "L";
    return isTeamHome ? "L" : "W";
  }
  return "D";
}

function getOpponentName(match: Match, teamName: string): string {
  return match.homeTeam === teamName ? match.awayTeam : match.homeTeam;
}

function getOppositionSignals(players: OppositionPlayer[]): {
  strengthInsight: string;
  weaknessInsight: string;
} {
  if (players.length === 0) {
    return {
      strengthInsight: "Limited scouting data available. Plan a balanced start and adapt in-game.",
      weaknessInsight: "No clear weakness detected from current data.",
    };
  }

  const battingCeiling = Math.max(...players.map((p) => p.stats?.runs ?? 0));
  const bowlingCeiling = Math.max(...players.map((p) => p.stats?.wickets ?? 0));
  const depthScore = average(players.map((p) => p.performanceScore));

  const strengthInsight =
    battingCeiling >= 380
      ? "Their top-order batting can create momentum quickly if not disrupted early."
      : bowlingCeiling >= 18
        ? "Their bowling unit can control phases and force low-percentage shots."
        : "They look balanced across roles with no single over-reliance.";

  const weaknessInsight =
    depthScore < 70
      ? "Their middle-lower depth appears less reliable; sustained pressure can create mistakes."
      : "Primary opportunity is role-targeting: break one key partnership and force rebuild mode.";

  return { strengthInsight, weaknessInsight };
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function clampPct(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}
