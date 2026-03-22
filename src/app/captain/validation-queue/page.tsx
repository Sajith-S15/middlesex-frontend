"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ValidationQueueRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/captain/team-dashboard");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-sm text-slate-500 dark:text-slate-400">Redirecting to Captain Hub...</p>
    </div>
  );
}
