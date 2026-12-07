import { useMemo, useState } from "react";
import { BookOpen, CalendarDays, CheckSquare, ChevronLeft, ChevronRight, Smile } from "lucide-react";
import { Link } from "react-router-dom";

import { getErrorMessage } from "../api/client";
import { ErrorState, LoadingState, PageHeader, Panel } from "../components/Primitives";
import { useEntries, useMoods, useTasks } from "../hooks/useRecords";
import { localDateKey } from "../utils/dates";

const MOOD_EMOJIS: Record<number, string> = { 1: "😢", 2: "😕", 3: "😐", 4: "😊", 5: "😍" };

export function CalendarPage() {
  const entriesQuery = useEntries();
  const moodsQuery = useMoods();
  const tasksQuery = useTasks();

  const today = new Date();
  const [viewDate, setViewDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedKey, setSelectedKey] = useState(() => localDateKey(today));

  const byDay = useMemo(() => {
    const entries = entriesQuery.data ?? [];
    const moods = moodsQuery.data ?? [];
    const tasks = tasksQuery.data ?? [];
    const map = new Map<
      string,
      { entries: typeof entries; moods: typeof moods; tasks: typeof tasks }
    >();
    const ensure = (key: string) => {
      let bucket = map.get(key);
      if (!bucket) {
        bucket = { entries: [], moods: [], tasks: [] };
        map.set(key, bucket);
      }
      return bucket;
    };
    for (const e of entries) ensure(localDateKey(e.created_at)).entries.push(e);
    for (const m of moods) ensure(localDateKey(m.created_at)).moods.push(m);
    for (const t of tasks) {
      const key = t.due_at ? localDateKey(t.due_at) : localDateKey(t.created_at);
      ensure(key).tasks.push(t);
    }
    return map;
  }, [entriesQuery.data, moodsQuery.data, tasksQuery.data]);

  if (entriesQuery.isPending || moodsQuery.isPending || tasksQuery.isPending) {
    return <LoadingState label="Loading your calendar…" />;
  }
  const error = entriesQuery.error ?? moodsQuery.error ?? tasksQuery.error;
  if (error) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        onRetry={() => {
          void entriesQuery.refetch();
          void moodsQuery.refetch();
          void tasksQuery.refetch();
        }}
      />
    );
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<Date | null> = [
    ...Array.from({ length: firstDayOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];

  const selectedBucket = byDay.get(selectedKey) ?? { entries: [], moods: [], tasks: [] };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="YOUR TIMELINE"
        title="Calendar"
        description="Browse your diary entries, mood check-ins, and scheduled tasks by day."
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(290px,0.9fr)]">
        <Panel className="dash-card">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <CalendarDays size={19} className="title-accent" />
              {viewDate.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="dash-pill-link px-2.5 py-2"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedKey(localDateKey(now));
                }}
                className="dash-pill-link"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="dash-pill-link px-2.5 py-2"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-muted">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-2">
            {cells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="h-20 rounded-xl" />;
              const key = localDateKey(cell);
              const bucket = byDay.get(key);
              const isSelected = key === selectedKey;
              const isToday = key === localDateKey(today);
              const mood = bucket?.moods[0];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  className={`calendar-day-cell ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}`}
                >
                  <span className="calendar-day-num">{cell.getDate()}</span>
                  <div className="mt-auto flex items-center justify-center gap-1">
                    {mood && <span className="text-sm">{MOOD_EMOJIS[mood.score]}</span>}
                    {(bucket?.entries.length ?? 0) > 0 && (
                      <span className="h-2 w-2 rounded-full bg-purple-500" title="Diary entry" />
                    )}
                    {(bucket?.tasks.length ?? 0) > 0 && (
                      <span className="h-2 w-2 rounded-full bg-emerald-500" title="Task" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel className="dash-card space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Activity on {selectedKey}</h2>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <BookOpen size={14} /> Diary Entries ({selectedBucket.entries.length})
              </h3>
              {selectedBucket.entries.length === 0 ? (
                <p className="text-xs text-muted">No diary entries on this day.</p>
              ) : (
                <ul className="space-y-2">
                  {selectedBucket.entries.map((e) => (
                    <li key={e.id} className="rounded-xl border border-[var(--ed-border)] p-3">
                      <strong className="block text-sm">{e.title || "Untitled entry"}</strong>
                      <p className="mt-1 line-clamp-2 text-xs text-muted">{e.content}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <Smile size={14} /> Mood Check-ins ({selectedBucket.moods.length})
              </h3>
              {selectedBucket.moods.length === 0 ? (
                <p className="text-xs text-muted">No mood logged for this day.</p>
              ) : (
                <ul className="space-y-2">
                  {selectedBucket.moods.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center gap-3 rounded-xl border border-[var(--ed-border)] p-3"
                    >
                      <span className="text-xl">{MOOD_EMOJIS[m.score]}</span>
                      <div>
                        <strong className="text-sm">{m.mood || `Score ${m.score}/5`}</strong>
                        {m.note && <p className="text-xs text-muted">{m.note}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <CheckSquare size={14} /> Tasks ({selectedBucket.tasks.length})
              </h3>
              {selectedBucket.tasks.length === 0 ? (
                <p className="text-xs text-muted">No tasks scheduled for this day.</p>
              ) : (
                <ul className="space-y-2">
                  {selectedBucket.tasks.map((t) => (
                    <li key={t.id} className="rounded-xl border border-[var(--ed-border)] p-3 text-sm">
                      <span className={t.done ? "line-through opacity-60" : "font-medium"}>
                        {t.title}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Link to="/diary" className="dash-pill-link">
              New entry
            </Link>
            <Link to="/mood" className="dash-pill-link">
              Log mood
            </Link>
            <Link to="/tasks" className="dash-pill-link">
              Add task
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
