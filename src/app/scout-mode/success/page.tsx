"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export default function ScoutModeSuccessPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAuthReady } = useAuth();
  const [countdown, setCountdown] = useState(4);

  useEffect(() => {
    if (!isAuthReady) return;
    if (!isAuthenticated || !user?.hasScoutMode) {
      router.replace("/scout-mode/auth");
    }
  }, [isAuthReady, isAuthenticated, user, router]);

  useEffect(() => {
    if (!isAuthReady || !user?.hasScoutMode) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push("/scout-mode/dashboard");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isAuthReady, user, router]);

  if (!isAuthReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Animated checkmark */}
        <div className="relative mx-auto w-24 h-24 mb-8">
          {/* Outer ring */}
          <svg className="w-24 h-24 animate-[scaleIn_0.5s_ease-out]" viewBox="0 0 96 96">
            <circle
              cx="48"
              cy="48"
              r="44"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-emerald-200 dark:text-emerald-900"
            />
            <circle
              cx="48"
              cy="48"
              r="44"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray="276.46"
              strokeDashoffset="0"
              strokeLinecap="round"
              className="text-emerald-500 animate-[drawCircle_0.8s_ease-out]"
              style={{ transformOrigin: "center", transform: "rotate(-90deg)" }}
            />
          </svg>
          {/* Check mark */}
          <div className="absolute inset-0 flex items-center justify-center animate-[fadeScaleIn_0.4s_ease-out_0.5s_both]">
            <svg className="w-10 h-10 text-emerald-600 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline
                points="4 12 9 17 20 6"
                className="animate-[drawCheck_0.5s_ease-out_0.7s_both]"
                style={{
                  strokeDasharray: 28,
                  strokeDashoffset: 28,
                }}
              />
            </svg>
          </div>
          {/* Celebration particles */}
          <div className="absolute inset-0 animate-[fadeIn_0.3s_ease-out_0.8s_both]">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <div
                key={deg}
                className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-emerald-400"
                style={{
                  transform: `rotate(${deg}deg) translateY(-52px)`,
                  opacity: 0,
                  animation: `particleBurst 0.6s ease-out ${0.9 + deg * 0.001}s both`,
                }}
              />
            ))}
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight animate-[fadeUp_0.5s_ease-out_0.6s_both]">
          You&apos;re In!
        </h1>
        <p className="mt-2 text-lg text-emerald-600 dark:text-emerald-400 font-semibold animate-[fadeUp_0.5s_ease-out_0.7s_both]">
          Scout Mode is unlocked
        </p>

        <div className="mt-6 space-y-2 animate-[fadeUp_0.5s_ease-out_0.8s_both]">
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Full league tables, AI player finder, and advanced filters are now yours.
            Start building your shortlist.
          </p>
        </div>

        <div className="mt-8 space-y-3 animate-[fadeUp_0.5s_ease-out_0.9s_both]">
          <Link
            href="/scout-mode/dashboard"
            className="inline-flex items-center justify-center w-full min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-md shadow-emerald-700/20"
          >
            Go to Scout Dashboard
          </Link>
          <p className="text-xs text-slate-400">
            Redirecting in {countdown}s...
          </p>
        </div>
      </div>

      {/* Keyframe animations */}
      <style jsx>{`
        @keyframes scaleIn {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes drawCircle {
          from { stroke-dashoffset: 276.46; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes fadeScaleIn {
          from { transform: scale(0.3); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes drawCheck {
          to { stroke-dashoffset: 0; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeUp {
          from { transform: translateY(12px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes particleBurst {
          0% { opacity: 0; transform: rotate(var(--deg)) translateY(-30px) scale(0.5); }
          50% { opacity: 1; }
          100% { opacity: 0; transform: rotate(var(--deg)) translateY(-60px) scale(0); }
        }
      `}</style>
    </div>
  );
}
