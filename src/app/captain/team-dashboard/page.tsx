"use client";

import { RequireAuth } from "@/components/auth/RequireAuth";
import { CaptainCommandCentre } from "@/components/captain/CaptainCommandCentre";

export default function TeamDashboard() {
  return (
    <RequireAuth allowedRoles={["Captain", "Club Owner"]}>
      <CaptainCommandCentre />
    </RequireAuth>
  );
}
