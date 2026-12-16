import { BookHeart, ClipboardCheck, Printer, Smile, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { getErrorMessage } from "../api/client";
import { ErrorState, LoadingState, PageHeader, Panel } from "../components/Primitives";
import { useInsightsOverview } from "../hooks/useRecords";

const MOOD_LABELS: Record<number, string> = {
  1: "Rough",
  2: "Low",
  3: "Okay",
  4: "Happy",
  5: "Excited",
};

export function ReportsPage() {
  const insightsQuery = useInsightsOverview();

  if (insightsQuery.isPending) return <LoadingState label="Preparing your reports…" />;
  if (insightsQuery.isError || !insightsQuery.data) {
    return (
      <ErrorState
        message={
          insightsQuery.error ? getErrorMessage(insightsQuery.error) : "Could not load reports."
        }
        onRetry={() => void insightsQuery.refetch()}
      />
    );
  }

  const { summary, mood_distribution: moods } = insightsQuery.data;
  const totalMoods = Object.values(moods).reduce((sum, n) => sum + n, 0);

  const stats = [
    { label: "Diary entries", value: summary.entries_count, icon: BookHeart },
    { label: "Mood check-ins", value: summary.checkins_count, icon: Smile },
    { label: "Tasks completed", value: summary.completed_tasks_count, icon: ClipboardCheck },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="MY REPORTS"
        title="Weekly Report"
        description="A printable snapshot of your writing, moods and progress this week."
        action={
          <button
            type="button"
            onClick={() => window.print()}
            className="dash-summary-cta mt-0 px-5"
          >
            <Printer size={15} />
            <span>Print report</span>
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <Panel key={label} className="flex items-center gap-4">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sage text-forest">
              <Icon size={20} />
            </span>
            <span>
              <strong className="block text-2xl font-extrabold text-ink">{value}</strong>
              <span className="text-sm text-muted">{label}</span>
            </span>
          </Panel>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel>
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-ink">
            <Sparkles size={18} className="text-forest" /> Summary
          </h2>
          <p className="text-sm leading-6 text-muted">{summary.narrative}</p>
          <p className="mt-4 text-sm text-ink">
            Overall tone: <strong className="capitalize">{summary.dominant_sentiment}</strong>
          </p>
          {summary.top_themes.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {summary.top_themes.map((theme) => (
                <span
                  key={theme}
                  className="rounded-full bg-sage px-3 py-1 text-xs font-semibold text-forest"
                >
                  {theme}
                </span>
              ))}
            </div>
          )}
        </Panel>

        <Panel>
          <h2 className="mb-4 text-lg font-bold text-ink">Mood breakdown</h2>
          {totalMoods === 0 ? (
            <p className="text-sm text-muted">
              No check-ins yet.{" "}
              <Link to="/mood" className="font-semibold text-forest">
                Log a mood
              </Link>
            </p>
          ) : (
            <ul className="space-y-3">
              {[5, 4, 3, 2, 1].map((score) => {
                const count = moods[score] ?? 0;
                const pct = Math.round((count / totalMoods) * 100);
                return (
                  <li key={score} className="text-sm">
                    <div className="mb-1 flex justify-between text-ink">
                      <span>{MOOD_LABELS[score]}</span>
                      <span className="text-muted">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-sage">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-[#7542C8] to-[#A879EE]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
