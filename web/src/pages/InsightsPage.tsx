import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Lightbulb, RefreshCw, Sparkles, TrendingUp } from "lucide-react";

import { refreshInsight } from "../api/dashboard";
import { getErrorMessage } from "../api/client";
import { GoldenTrophyIllustration } from "../components/Illustrations";
import { ErrorState, LoadingState, PageHeader, Panel } from "../components/Primitives";
import { recordKeys, useInsightsOverview } from "../hooks/useRecords";
import { formatDate } from "../utils/dates";

const SCORE_LABELS: Record<number, string> = {
  1: "Rough (1)",
  2: "Low (2)",
  3: "Okay (3)",
  4: "Happy (4)",
  5: "Excited (5)",
};

export function InsightsPage() {
  const queryClient = useQueryClient();
  const insightsQuery = useInsightsOverview();

  const refreshMutation = useMutation({
    mutationFn: refreshInsight,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recordKeys.insights });
      void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
    },
  });

  if (insightsQuery.isPending) return <LoadingState label="Analyzing your journal insights…" />;
  if (insightsQuery.isError || !insightsQuery.data) {
    return (
      <ErrorState
        message={insightsQuery.error ? getErrorMessage(insightsQuery.error) : "Could not load insights."}
        onRetry={() => void insightsQuery.refetch()}
      />
    );
  }

  const data = insightsQuery.data;
  const maxMoodCount = Math.max(1, ...Object.values(data.mood_distribution));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="REFLECTION ANALYTICS"
        title="Insights & Weekly Summary"
        description="See emotional patterns, writing themes, and saved AI reflections over time."
        action={
          <button
            type="button"
            disabled={refreshMutation.isPending}
            onClick={() => void refreshMutation.mutateAsync()}
            className="dash-summary-cta mt-0 px-5"
          >
            <RefreshCw size={15} className={refreshMutation.isPending ? "animate-spin" : ""} />
            <span>Save Weekly Snapshot</span>
          </button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel className="dash-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Sparkles size={19} className="text-amber-400" /> AI Insight Highlight
            </h2>
            {data.ai_insight.mood_change_percent !== null && (
              <span className="dash-pill-link">
                <TrendingUp size={13} />
                {data.ai_insight.mood_change_percent >= 0 ? "+" : ""}
                {data.ai_insight.mood_change_percent}% vs last week
              </span>
            )}
          </div>
          <div className="ai-bubble-main">
            <p className="text-sm font-medium">{data.ai_insight.headline}</p>
          </div>
          <div className="ai-bubble-tip">
            <Lightbulb size={18} className="shrink-0 text-amber-400" />
            <p className="text-sm">{data.ai_insight.tip}</p>
          </div>
        </Panel>

        <Panel className="dash-card flex items-center justify-between gap-4">
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <BarChart3 size={19} className="title-accent" /> Your Weekly Summary
            </h2>
            <p className="text-sm leading-relaxed text-muted">{data.summary.narrative}</p>
            <div className="flex flex-wrap gap-2">
              <span className="dash-pill-link">{data.summary.entries_count} entries</span>
              <span className="dash-pill-link">{data.summary.checkins_count} check-ins</span>
              <span className="dash-pill-link">{data.summary.completed_tasks_count} tasks done</span>
            </div>
          </div>
          <GoldenTrophyIllustration className="hidden h-28 w-28 shrink-0 sm:block" />
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel className="dash-card space-y-4">
          <h2 className="text-base font-bold">Mood Score Distribution</h2>
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((score) => {
              const count = data.mood_distribution[score] ?? 0;
              const pct = Math.round((count / maxMoodCount) * 100);
              return (
                <div key={score} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{SCORE_LABELS[score]}</span>
                    <span className="text-muted">{count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--ed-surface-soft)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7242e8] to-[#a779ff]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel className="dash-card space-y-4">
          <h2 className="text-base font-bold">Entry Sentiment & Focus Themes</h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(data.sentiment_counts).length === 0 ? (
              <p className="text-xs text-muted">Write diary entries to see sentiment patterns.</p>
            ) : (
              Object.entries(data.sentiment_counts).map(([label, count]) => (
                <span key={label} className="dash-pill-link">
                  {label}: {count}
                </span>
              ))
            )}
          </div>
          <div className="pt-2">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
              Top Themes This Week
            </p>
            <div className="flex flex-wrap gap-2">
              {data.summary.top_themes.map((theme) => (
                <span
                  key={theme}
                  className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800"
                >
                  #{theme}
                </span>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <Panel className="dash-card space-y-3">
        <h2 className="text-base font-bold">Saved Insight Snapshots</h2>
        {data.history.length === 0 ? (
          <p className="text-xs text-muted">
            Click “Save Weekly Snapshot” above to store an insight in your history.
          </p>
        ) : (
          <ul className="space-y-2">
            {data.history.map((item) => (
              <li key={item.id} className="rounded-xl border border-[var(--ed-border)] p-3">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span className="font-semibold uppercase">{item.kind.replace("_", " ")}</span>
                  <span>{formatDate(item.created_at)}</span>
                </div>
                <p className="mt-1 text-sm">{item.content}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
