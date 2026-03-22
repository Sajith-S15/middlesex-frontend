import type { BattingStyle, BowlingType, PrimaryRole, SubscriptionPlan } from "./player";

export type UserRole = "Player" | "Captain" | "Club Owner" | "Scouter";

/** Roles users pick during onboarding and in the header role switcher. Club Owner and Scouter are handled in separate flows. */
export const ONBOARDING_ROLES: UserRole[] = ["Player", "Captain"];

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  roles: UserRole[];
  activeRole: UserRole;
  playerId: string;
  teamId: string;
  plan: SubscriptionPlan;
  hasCompletedCricketDNA: boolean;
  battingStyle?: BattingStyle;
  bowlingType?: BowlingType;
  bowlingSubType?: string;
  primaryRole?: PrimaryRole;
  hasScoutMode?: boolean;
}
