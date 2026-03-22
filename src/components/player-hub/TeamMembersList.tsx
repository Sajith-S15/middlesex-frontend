"use client";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  stats: {
    runs?: number;
    average?: number;
    wickets?: number;
    economy?: number;
  };
}

interface TeamMembersListProps {
  members: TeamMember[];
}

export function TeamMembersList({ members }: TeamMembersListProps) {
  const getRoleColor = (role: string) => {
    if (role.includes("Batter")) return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200";
    if (role.includes("Bowler")) return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
    if (role.includes("Keeper")) return "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200";
    if (role.includes("Captain")) return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200";
    return "bg-slate-100 text-slate-800 dark:bg-slate-900/40 dark:text-slate-200";
  };

  const getStatLabel = (member: TeamMember) => {
    if (member.stats.wickets !== undefined) {
      return `${member.stats.wickets} wickets`;
    }
    if (member.stats.runs !== undefined) {
      return `${member.stats.runs} runs`;
    }
    return "No stats";
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-50 tracking-tight mb-5">
          Team Members
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((member) => (
          <button
            key={member.id}
            className="p-5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-600 transition-all text-left"
            aria-label={`${member.name} - ${member.role}`}
          >
            {/* Member card header */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm truncate">
                  {member.name}
                </h4>
              </div>
              <div
                className={`px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ${getRoleColor(member.role)}`}
              >
                {member.role.split(" ")[0]}
              </div>
            </div>

            {/* Role full text */}
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">{member.role}</p>

            {/* Stats */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {getStatLabel(member)}
              </p>
              {member.stats.average && (
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Avg {member.stats.average.toFixed(1)}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 italic">
        Click on a teammate to view their detailed profile.
      </p>
    </div>
  );
}
