import { PageHeader } from "@/components/common/PageHeader";
import { ChatPanel } from "@/components/ai/ChatPanel";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function AiAnalystPage() {
  return (
    <RequireAuth>
    <div className="space-y-6">
      <PageHeader
        title="AI Cricket Analyst"
        subtitle="Ask tactical questions, get coaching suggestions for your game, and plan your next match strategy."
      />
      <ChatPanel />
      <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
        This is a preview with sample responses. In the full experience, your analysis will be generated in real time.
      </p>
    </div>
    </RequireAuth>
  );
}
