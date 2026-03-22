"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import type { UserRole } from "@/lib/types/user";

interface RequireAuthProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function RequireAuth({ children, allowedRoles }: RequireAuthProps) {
  const { isAuthenticated, isAuthReady, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthReady && !isAuthenticated) {
      router.replace("/auth/login?from=" + encodeURIComponent(typeof window !== "undefined" ? window.location.pathname : ""));
    }
  }, [isAuthenticated, isAuthReady, router]);

  if (!isAuthReady) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-slate-600 dark:text-slate-400">Redirecting to log in...</p>
      </div>
    );
  }

  if (allowedRoles && user && !allowedRoles.includes(user.activeRole)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-red-700 dark:text-red-300 mb-2">Access Denied</h1>
          <p className="text-red-600 dark:text-red-400 mb-4">
            This action is only available when you're acting as: <strong>{allowedRoles.join(", ")}</strong>
          </p>
          <p className="text-red-600 dark:text-red-400 text-sm mb-6">
            Switch your role using the role selector at the top right to continue.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
