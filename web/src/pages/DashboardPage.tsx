import { useMemo } from "react";
import { ArrowRight, BookOpen, CalendarDays, CheckSquare2, Clock3, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { getErrorMessage } from "../api/client";
import { EmptyState, ErrorState, LoadingState, Panel } from "../components/Primitives";
import { useEntries, useMoods, useTasks } from "../hooks/useRecords";
import { formatDate, localDateKey, relativeDate } from "../utils/dates";

const moodWords = ["Rough", "Low", "Okay", "Good", "Great"];

export function DashboardPage() {
  const entriesQuery = useEntries();
  const tasksQuery = useTasks();
  const moodsQuery = useMoods();
  const loading = entriesQuery.isPending || tasksQuery.isPending || moodsQuery.isPending;
  const error = entriesQuery.error ?? tasksQuery.error ?? moodsQuery.error;

  const entries = useMemo(
    () =>
      [...(entriesQuery.data ?? [])].sort(
        (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
      ),
    [entriesQuery.data],
  );
  const tasks = useMemo(
    () =>
      [...(tasksQuery.data ?? [])]
        .filter((task) => !task.done)
        .sort((a, b) => {
          if (!a.due_at) return b.due_at ? 1 : Date.parse(b.created_at) - Date.parse(a.created_at);
          if (!b.due_at) return -1;
          return Date.parse(a.due_at) - Date.parse(b.due_at);
        }),
    [tasksQuery.data],
  );
  const todayMood = useMemo(() => {
    const today = localDateKey(new Date());
    return [...(moodsQuery.data ?? [])]
      .filter((mood) => localDateKey(mood.created_at) === today)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0];
  }, [moodsQuery.data]);

  if (loading) return <LoadingState label="Gathering your daybook…" />;
  if (error)
    return (
      <ErrorState
        message={getErrorMessage(error)}
        onRetry={() => {
          void entriesQuery.refetch();
          void tasksQuery.refetch();
          void moodsQuery.refetch();
        }}
      />
    );

  return (
    <>
      <section className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(250px,0.7fr)]">
        <div className="relative overflow-hidden rounded-[28px] bg-forest px-6 py-8 text-white sm:px-9 sm:py-10">
          <div className="absolute -right-16 -bottom-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="relative max-w-xl">
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-terracotta-light uppercase">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(new Date().toISOString(), {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
            <h1 className="font-display text-4xl leading-tight sm:text-5xl">
              Make a little room for yourself.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/70">
              A note, a plan, a moment to check in. Start wherever you are.
            </p>
            <Link
              to="/diary"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-forest transition hover:bg-cream"
            >
              Write in your diary <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <Panel className="flex flex-col justify-between bg-[#fbf1e9]">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-terracotta uppercase">
              Today’s mood
            </p>
            {todayMood ? (
              <div className="mt-5 flex items-center gap-4">
                <div className="grid h-16 w-16 place-items-center rounded-[22px] bg-white font-display text-3xl text-forest">
                  {todayMood.score}
                </div>
                <div>
                  <p className="font-display text-2xl text-ink">
                    {todayMood.mood ?? moodWords[todayMood.score - 1]}
                  </p>
                  <p className="mt-1 text-sm text-muted">A moment you made time for.</p>
                </div>
              </div>
            ) : (
              <div className="mt-7">
                <p className="font-display text-2xl text-ink">How are you, really?</p>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Take a breath and make a small check-in.
                </p>
              </div>
            )}
          </div>
          <Link
            to="/mood"
            className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-forest hover:underline"
          >
            {todayMood ? "View mood notes" : "Check in with yourself"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-terracotta uppercase">
                Your reflections
              </p>
              <h2 className="mt-1 font-display text-2xl text-ink">Latest entries</h2>
            </div>
            <Link
              className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline"
              to="/diary"
            >
              All entries <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {entries.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="Your story starts with a sentence"
              description="Save a thought from today, however small."
              action={
                <Link to="/diary" className="text-sm font-bold text-forest hover:underline">
                  Write your first entry
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {entries.slice(0, 3).map((entry) => (
                <Link key={entry.id} to="/diary" className="block">
                  <Panel className="transition hover:border-forest/25 hover:shadow-md">
                    <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                      <Clock3 className="h-3.5 w-3.5" />
                      {relativeDate(entry.created_at)} ·{" "}
                      {formatDate(entry.created_at, { hour: "numeric", minute: "2-digit" })}
                    </p>
                    <h3 className="mt-2 font-display text-xl text-ink">
                      {entry.title || "Untitled entry"}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">
                      {entry.content}
                    </p>
                  </Panel>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-6">
          <div>
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-terracotta uppercase">
                  Gentle momentum
                </p>
                <h2 className="mt-1 font-display text-2xl text-ink">Open tasks</h2>
              </div>
              <Link
                className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline"
                to="/tasks"
              >
                See list <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {tasks.length === 0 ? (
              <Panel className="flex items-center gap-3 bg-sage/55">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-white text-forest">
                  <CheckSquare2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-ink">Nothing waiting on you</p>
                  <p className="mt-1 text-sm text-muted">Enjoy the breathing room.</p>
                </div>
              </Panel>
            ) : (
              <Panel className="p-3 sm:p-4">
                <ul className="divide-y divide-line">
                  {tasks.slice(0, 4).map((task) => (
                    <li key={task.id} className="flex items-start gap-3 px-2 py-3">
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-terracotta" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{task.title}</p>
                        {task.due_at && (
                          <p className="mt-1 text-xs text-muted">Due {relativeDate(task.due_at)}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
          </div>
          <Panel className="relative overflow-hidden border-[#e4d9c8] bg-[#eee8dc]">
            <div className="absolute -right-7 -bottom-9 text-[#d9cebd]">
              <Sparkles className="h-28 w-28" strokeWidth={0.8} />
            </div>
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-terracotta uppercase">
                <Sparkles className="h-3 w-3" /> On the horizon
              </span>
              <h3 className="mt-4 font-display text-xl text-ink">AI insights</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                A thoughtful look at patterns in your writing is planned for a future update.
              </p>
              <p className="mt-4 text-xs font-semibold text-muted">Coming in a later phase</p>
            </div>
          </Panel>
        </div>
      </section>
    </>
  );
}
