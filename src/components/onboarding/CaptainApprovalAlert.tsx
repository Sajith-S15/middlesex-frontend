import type { UserRole } from "@/lib/types/user";

interface CaptainApprovalAlertProps {
  selectedRoles: UserRole[];
}

/**
 * Inline warning alert shown when a user selects the Captain role during onboarding.
 * Applied per the plan's UX Pro Max framework for forms & feedback (progressive disclosure).
 * 
 * Design:
 * - Only shows if "Captain" is in selectedRoles
 * - Non-blocking inline callout (doesn't interrupt flow)
 * - Warning amber color with icon and clear messaging
 * - Responsive: full-width on mobile, constrained on tablet+
 * 
 * Accessibility:
 * - Uses semantic HTML with clear color + icon (not color-only)
 * - Focus management through parent form
 * - Screen reader friendly text
 */
export function CaptainApprovalAlert({ selectedRoles }: CaptainApprovalAlertProps) {
  // Only show if Captain role is selected
  if (!selectedRoles.includes("Captain")) {
    return null;
  }

  return (
    <div className="rounded-xl border-l-4 border-amber-600 dark:border-amber-500 bg-amber-50 dark:bg-amber-950/40 p-4 sm:p-5 flex items-start gap-4 animate-in fade-in slide-in-from-top-2 duration-200">
      {/* Warning Icon */}
      <div className="flex-shrink-0 pt-0.5">
        <svg
          className="w-6 h-6 text-amber-600 dark:text-amber-500"
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm sm:text-base font-semibold text-amber-900 dark:text-amber-100 mb-1">
          Identity Verification Required
        </h3>
        <p className="text-sm text-amber-800 dark:text-amber-200 leading-relaxed">
          As a Captain, your identity and cricket DNA will need verification before you can fully manage your team. Your profile will be reviewed by our team to ensure accuracy.
        </p>

        {/* Info Badge (optional, subtle) */}
        <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-100 dark:bg-amber-900/50">
          <svg className="w-3 h-3 text-amber-700 dark:text-amber-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <span className="text-xs font-medium text-amber-700 dark:text-amber-300">You can still proceed</span>
        </div>
      </div>
    </div>
  );
}
