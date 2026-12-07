import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Heart, Sparkles } from "lucide-react";

import { createMood } from "../api/moods";
import { getErrorMessage } from "../api/client";
import { MoodForm } from "../components/MoodForm";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel } from "../components/Primitives";
import { useMoods, recordKeys } from "../hooks/useRecords";
import type { MoodCreate } from "../types";
import { formatDate, localDateKey } from "../utils/dates";

const scoreWords = ["Rough", "Low", "Okay", "Good", "Great"];

export function MoodPage() {
  const queryClient = useQueryClient();
  const moodsQuery = useMoods();
  const createMutation = useMutation({
    mutationFn: createMood,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recordKeys.moods });
      void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
      void queryClient.invalidateQueries({ queryKey: recordKeys.insights });
    },
  });
  const moods = useMemo(
    () =>
      [...(moodsQuery.data ?? [])].sort(
        (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
      ),
    [moodsQuery.data],
  );

  async function saveMood(payload: MoodCreate) {
    await createMutation.mutateAsync(payload);
  }

  if (moodsQuery.isPending) return <LoadingState label="Checking in with your recent moods…" />;
  if (moodsQuery.isError)
    return (
      <ErrorState
        message={getErrorMessage(moodsQuery.error)}
        onRetry={() => void moodsQuery.refetch()}
      />
    );

  const todayKey = localDateKey(new Date());
  const todayMood = moods.find((record) => localDateKey(record.created_at) === todayKey);

  return (
    <>
      <PageHeader
        eyebrow="Notice, without judging"
        title="Mood notes"
        description="A small check-in can help you see how your days are taking shape."
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)]">
        <div className="space-y-5">
          <MoodForm saving={createMutation.isPending} onSave={saveMood} />
          {todayMood && (
            <Panel className="flex items-center gap-4 border-forest/15 bg-sage/55">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white font-display text-xl text-forest">
                {todayMood.score}
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide text-forest uppercase">
                  Today’s check-in saved
                </p>
                <p className="mt-1 text-sm text-muted">
                  You marked today as feeling{" "}
                  {todayMood.mood ?? scoreWords[todayMood.score - 1]?.toLowerCase()}.
                </p>
              </div>
            </Panel>
          )}
        </div>
        <section>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-terracotta uppercase">
                A gentle look back
              </p>
              <h2 className="mt-1 font-display text-2xl text-ink">Recent check-ins</h2>
            </div>
            <span className="text-xs text-muted">{moods.length} total</span>
          </div>
          {moods.length === 0 ? (
            <EmptyState
              icon={<Heart className="h-5 w-5" />}
              title="Your mood history starts here"
              description="Check in whenever you like. A quick note can help you remember the shape of a day."
            />
          ) : (
            <div className="space-y-3">
              {moods.slice(0, 12).map((record) => (
                <Panel key={record.id} className="flex items-start gap-4 p-4 sm:p-5">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage font-display text-xl text-forest">
                    {record.score}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="font-semibold text-ink">
                        {record.mood ?? scoreWords[record.score - 1]}
                      </p>
                      <span className="text-muted">·</span>
                      <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(record.created_at)}
                      </p>
                    </div>
                    {record.note && (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">
                        {record.note}
                      </p>
                    )}
                  </div>
                </Panel>
              ))}
            </div>
          )}
          <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta" /> Mood scores are
            personal snapshots, not a diagnosis.
          </p>
        </section>
      </div>
    </>
  );
}
