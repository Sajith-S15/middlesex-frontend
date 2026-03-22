"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthUser, UserRole } from "@/lib/types/user";
import type { BattingStyle, BowlingType, PrimaryRole } from "@/lib/types/player";
import { MOCK_AUTH_USERS } from "@/lib/mock/users";

const STORAGE_KEY = "middlesex_crickethub_user";

interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => AuthUser | null;
  logout: () => void;
  setUser: (user: AuthUser | null) => void;
  updateRoles: (roles: UserRole[], options?: { markOnboardingComplete?: boolean }) => void;
  updateCricketDNA: (data: {
    battingStyle: BattingStyle;
    bowlingType: BowlingType;
    bowlingSubType?: string;
    primaryRole: PrimaryRole;
  }) => void;
  setActiveRole: (role: UserRole) => void;
  enableScoutMode: () => void;
  isAuthenticated: boolean;
  isAuthReady: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser & { role?: UserRole; roles?: UserRole[]; activeRole?: UserRole };

    // Upgrade legacy users that only had a single `role` field
    if (!parsed.roles || !parsed.activeRole) {
      const legacyRole = parsed.activeRole ?? parsed.role ?? "Player";
      return {
        ...parsed,
        roles: parsed.roles && parsed.roles.length > 0 ? parsed.roles : [legacyRole],
        activeRole: legacyRole,
      };
    }

    return parsed as AuthUser;
  } catch {
    return null;
  }
}

function saveUser(user: AuthUser | null) {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    setUserState(loadStoredUser());
    setIsAuthReady(true);
  }, []);

  const setUser = useCallback((next: AuthUser | null) => {
    setUserState(next);
    saveUser(next);
  }, []);

  const login = useCallback((email: string, _password: string): AuthUser | null => {
    const found = MOCK_AUTH_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return null;
    setUserState(found);
    saveUser(found);
    return found;
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
    saveUser(null);
  }, []);

  const updateRoles = useCallback(
    (roles: UserRole[], options?: { markOnboardingComplete?: boolean }) => {
      if (!user || roles.length === 0) return;
      const activeRole = roles.includes(user.activeRole) ? user.activeRole : roles[0];
      const next: AuthUser = {
        ...user,
        roles,
        activeRole,
        ...(options?.markOnboardingComplete ? { hasCompletedCricketDNA: true } : {}),
      };
      setUserState(next);
      saveUser(next);
    },
    [user]
  );

  const updateCricketDNA = useCallback(
    (data: {
      battingStyle: BattingStyle;
      bowlingType: BowlingType;
      bowlingSubType?: string;
      primaryRole: PrimaryRole;
    }) => {
      if (!user) return;
      const next: AuthUser = {
        ...user,
        ...data,
        hasCompletedCricketDNA: true,
      };
      setUserState(next);
      saveUser(next);
    },
    [user]
  );

  const setActiveRole = useCallback(
    (role: UserRole) => {
      if (!user || !user.roles.includes(role)) return;
      const next: AuthUser = {
        ...user,
        activeRole: role,
      };
      setUserState(next);
      saveUser(next);
    },
    [user]
  );

  const enableScoutMode = useCallback(() => {
    if (!user) return;
    const next: AuthUser = { ...user, hasScoutMode: true };
    setUserState(next);
    saveUser(next);
  }, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login,
      logout,
      setUser,
      updateRoles,
      updateCricketDNA,
      setActiveRole,
      enableScoutMode,
      isAuthenticated: !!user,
      isAuthReady,
    }),
    [user, login, logout, setUser, updateRoles, updateCricketDNA, setActiveRole, enableScoutMode, isAuthReady]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
