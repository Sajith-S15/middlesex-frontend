// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/common/PageHeader";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CaptainApprovalAlert } from "@/components/onboarding/CaptainApprovalAlert";
import { useAuth } from "@/contexts/AuthContext";
import type { BattingStyle, BowlingType, PrimaryRole } from "@/lib/types";
import { ONBOARDING_ROLES, type UserRole } from "@/lib/types/user";

const ALL_ROLES = ONBOARDING_ROLES;

const ROLE_ICONS: Record<(typeof ONBOARDING_ROLES)[number], string> = {
  Player: "👤",
  Captain: "⚡",
};

const ROLE_DESCRIPTIONS: Record<(typeof ONBOARDING_ROLES)[number], string> = {
  Player: "I play in league matches.",
  Captain: "I manage lineups, availability, and squad.",
};

const bowlingArmOptions: Record<BowlingType, string[]> = {
  Pace: ["Right Arm", "Left Arm"],
  Spin: ["Right Arm", "Left Arm"],
  None: [],
};

export default function CricketDnaPage() {
  const router = useRouter();
  const { user, setUser, updateRoles } = useAuth();
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);
  const [playsCricket, setPlaysCricket] = useState<boolean | null>(null);
  const [batting, setBatting] = useState<BattingStyle>("Right Hand");
  const [bowling, setBowling] = useState<BowlingType>("None");
  const [bowlingSubtype, setBowlingSubtype] = useState("");
  const [role, setRole] = useState<PrimaryRole>("Batter");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      const roles = (user.roles ?? []).filter((r) => ALL_ROLES.includes(r));
      setSelectedRoles(roles.length ? roles : []);
      if (user.roles?.includes("Player")) setPlaysCricket(true);
    }
  }, [user?.id]);

  const hasCaptain = selectedRoles.includes("Captain");
  const hasPlayer = selectedRoles.includes("Player");
  const showDnaFields = hasPlayer || hasCaptain || playsCricket === true;
  const effectivePlays = hasPlayer || hasCaptain || playsCricket === true;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || selectedRoles.length === 0) return;
    setIsSubmitting(true);

    const finalRoles =
      (playsCricket === true || hasCaptain) && !hasPlayer
        ? [...selectedRoles, "Player"]
        : selectedRoles;
    const rolesToSave = finalRoles.length > 0 ? finalRoles : selectedRoles;
    const activeRole = rolesToSave.includes(user.activeRole)
      ? user.activeRole
      : rolesToSave[0];

    if (effectivePlays || playsCricket) {
      setUser({
        ...user,
        roles: rolesToSave as UserRole[],
        activeRole: activeRole as UserRole,
        battingStyle: batting,
        bowlingType: bowling,
        bowlingSubType: bowling !== "None" ? bowlingSubtype || undefined : undefined,
        primaryRole: role,
        hasCompletedCricketDNA: true,
      });
    } else {
      updateRoles(rolesToSave as UserRole[], { markOnboardingComplete: true });
    }

    router.push("/players/dashboard");
  }

  const canSubmit =
    selectedRoles.length > 0 &&
    (effectivePlays || playsCricket === false) &&
    (!showDnaFields || (bowling === "None" || !!bowlingSubtype));

  return (
    <RequireAuth>
      <div className="max-w-2xl mx-auto py-12 px-4">
        <PageHeader
          title="Identity & Cricket DNA"
          subtitle={user ? `Hi ${user.name.split(" ")[0]} - tell us your role at the club and how you play.` : "Tell us your role and playing style so we can personalize your experience. You can update this later."}
        />

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Section 1: Which hats do you wear at the club? */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Which hats do you wear at the club?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Select all that apply. If you also play, make sure to select Player.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ALL_ROLES.map((r) => {
                const selected = selectedRoles.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setSelectedRoles((prev) => {
                        const isRemoving = prev.includes(r);
                        let next = isRemoving ? prev.filter((x) => x !== r) : [...prev, r];

                        // If Captain is selected, also select Player
                        if (r === "Captain" && !isRemoving && !next.includes("Player")) {
                          next = [...next, "Player"];
                        }

                        return next;
                      });

                      if ((r === "Player" || r === "Captain") && !selectedRoles.includes(r)) {
                        setPlaysCricket(true);
                      }
                    }}
                    className={`flex flex-col items-start px-4 py-3 rounded-lg border text-left transition-colors ${
                      selected
                        ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-500 hover:bg-emerald-50/60 dark:hover:bg-emerald-900/20"
                    }`}
                  >
                    <span className="text-3xl leading-none mb-2" aria-hidden="true">
                      {ROLE_ICONS[r]}
                    </span>
                    <span className="font-semibold">{r}</span>
                    <span
                      className={`text-xs mt-1 leading-relaxed ${
                        selected
                          ? "text-emerald-800/90 dark:text-emerald-200/90"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {ROLE_DESCRIPTIONS[r]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Captain Approval Alert */}
            <CaptainApprovalAlert selectedRoles={selectedRoles} />
          </section>

          {/* Section 2: Playing style (or yes/no when role doesn’t imply playing yet) */}
          <section className="space-y-4">
            {showDnaFields ? (
              <>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Your playing style
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Batting, bowling, and how you see yourself on the team help us show the right stats, badges, and tips for you.
                </p>
              </>
            ) : (
              !(hasPlayer || hasCaptain) && (
                <>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Do you play in league matches?
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Say yes if you bat, bowl, or keep in games—even part-time. Say no if you're only involved off the field for now.
                  </p>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                      <input
                        type="radio"
                        name="plays"
                        checked={playsCricket === true}
                        onChange={() => setPlaysCricket(true)}
                        className="w-4 h-4 accent-emerald-600"
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-200">Yes, I play</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                      <input
                        type="radio"
                        name="plays"
                        checked={playsCricket === false}
                        onChange={() => setPlaysCricket(false)}
                        className="w-4 h-4 accent-emerald-600"
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-200">No, not as a player</span>
                    </label>
                  </div>
                </>
              )
            )}

            {showDnaFields && (
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950 p-5 space-y-6">
                <p className="text-sm text-emerald-900 dark:text-emerald-200">
                  <span className="font-semibold">Why this matters:</span> We use this to line up your profile with how you actually play.
                </p>

                {/* Batting Style */}
                <fieldset className="space-y-3">
                  <legend className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Batting style
                  </legend>
                  <div className="space-y-2">
                    {(["Right Hand", "Left Hand"] as BattingStyle[]).map((option) => (
                      <label
                        key={option}
                        className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <input
                          type="radio"
                          name="batting"
                          value={option}
                          checked={batting === option}
                          onChange={(e) => setBatting(e.target.value as BattingStyle)}
                          className="w-4 h-4 accent-emerald-600"
                        />
                        <span className="font-medium text-slate-800 dark:text-slate-200">{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* Bowling Type */}
                <fieldset className="space-y-3">
                  <legend className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Bowling type
                  </legend>
                  <div className="space-y-2">
                    {(["Pace", "Spin", "None"] as BowlingType[]).map((option) => (
                      <div key={option}>
                        <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                          <input
                            type="radio"
                            name="bowling"
                            value={option}
                            checked={bowling === option}
                            onChange={(e) => {
                              setBowling(e.target.value as BowlingType);
                              setBowlingSubtype("");
                            }}
                            className="w-4 h-4 accent-emerald-600"
                          />
                          <span className="font-medium text-slate-800 dark:text-slate-200">{option}</span>
                        </label>
                        {bowling === option && option !== "None" && (
                          <div className="mt-2 ml-7">
                            <div className="space-y-2">
                              {bowlingArmOptions[option].map((armOption) => (
                                <label
                                  key={armOption}
                                  className="flex items-center gap-3 p-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                >
                                  <input
                                    type="radio"
                                    name={`bowling-${option}`}
                                    value={armOption}
                                    checked={bowlingSubtype === armOption}
                                    onChange={(e) => setBowlingSubtype(e.target.value)}
                                    className="w-4 h-4 accent-emerald-600"
                                  />
                                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                    {armOption}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </fieldset>

                {/* Primary Role */}
                <fieldset className="space-y-3">
                  <legend className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Primary role in the team
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(["Batter", "Bowler", "All-rounder", "Wicket Keeper"] as PrimaryRole[]).map((option) => (
                      <label
                        key={option}
                        className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <input
                          type="radio"
                          name="role"
                          value={option}
                          checked={role === option}
                          onChange={(e) => setRole(e.target.value as PrimaryRole)}
                          className="w-4 h-4 accent-emerald-600"
                        />
                        <span className="font-medium text-slate-800 dark:text-slate-200 text-sm">{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}
          </section>

          <button
            type="submit"
            disabled={!canSubmit || isSubmitting}
            className="w-full py-2.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Setting up your profile..." : "Continue to Dashboard"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          You can update roles and playing style later from your profile settings.
        </p>
      </div>
    </RequireAuth>
  );
}
