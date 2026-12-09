import { ArrowLeft, BookOpen, CalendarDays, CheckCircle2, Clock3, Smile } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";

import { getErrorMessage } from "../api/client";
import { ErrorState, LoadingState, Panel } from "../components/Primitives";
import { useEntries, useMoods, useTasks } from "../hooks/useRecords";
import { localDateKey } from "../utils/dates";

const moodEmoji: Record<number, string> = { 1: "😢", 2: "😕", 3: "😐", 4: "😊", 5: "😍" };
const timeLabel = (date: string) => new Date(date).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

export function CalendarDayPage() {
  const { date = "" } = useParams();
  const entriesQuery = useEntries();
  const moodsQuery = useMoods();
  const tasksQuery = useTasks();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(`${date}T00:00:00`).getTime())) {
    return <Navigate to="/calendar" replace />;
  }
  if (entriesQuery.isPending || moodsQuery.isPending || tasksQuery.isPending) return <LoadingState label="Gathering this day’s memories…" />;
  const error = entriesQuery.error ?? moodsQuery.error ?? tasksQuery.error;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={() => { void entriesQuery.refetch(); void moodsQuery.refetch(); void tasksQuery.refetch(); }} />;

  const entries = (entriesQuery.data ?? []).filter((entry) => !entry.is_draft && localDateKey(entry.created_at) === date).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const moods = (moodsQuery.data ?? []).filter((mood) => localDateKey(mood.created_at) === date).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const tasks = (tasksQuery.data ?? []).filter((task) => localDateKey(task.due_at ?? task.created_at) === date).sort((a, b) => Date.parse(a.due_at ?? a.created_at) - Date.parse(b.due_at ?? b.created_at));
  const dayDate = new Date(`${date}T00:00:00`);
  const heading = dayDate.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const hasContent = entries.length + moods.length + tasks.length > 0;
  const eventCount = tasks.filter((task) => task.kind === "event").length;
  const taskCount = tasks.length - eventCount;
  const timeline = [
    ...entries.map((record) => ({ kind: "entry" as const, at: record.created_at, record })),
    ...moods.map((record) => ({ kind: "mood" as const, at: record.created_at, record })),
    ...tasks.map((record) => ({ kind: "event" as const, at: record.due_at ?? record.created_at, record })),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));

  return <div className="calendar-day-page">
    <Link to="/calendar" className="calendar-day-back"><ArrowLeft size={16} /> Back to calendar</Link>
    <header className="calendar-day-hero"><div className="calendar-day-hero-icon"><CalendarDays /></div><div><p>YOUR DAY, AT A GLANCE</p><h1>{heading}</h1><span>{entries.length} {entries.length === 1 ? "diary entry" : "diary entries"} · {moods.length} mood {moods.length === 1 ? "check-in" : "check-ins"} · {eventCount} {eventCount === 1 ? "event" : "events"} · {taskCount} {taskCount === 1 ? "task" : "tasks"}</span></div></header>
    {!hasContent ? <Panel className="calendar-day-empty"><CalendarDays /><h2>A quiet day</h2><p>There are no diary entries, mood check-ins, or events for this date.</p><div><Link to="/diary">Write an entry</Link><Link to="/mood">Log your mood</Link><Link to="/tasks">Add an event</Link></div></Panel> : <div className="calendar-day-timeline">{timeline.map((item) => <article key={`${item.kind}-${item.record.id}`} className={`calendar-timeline-item ${item.kind}`}>
      <div className="calendar-timeline-rail"><span>{item.kind === "entry" ? <BookOpen /> : item.kind === "mood" ? <Smile /> : <CheckCircle2 />}</span></div>
      {item.kind === "entry" && <div className={`calendar-timeline-card diary ${item.record.photo_data ? "has-photo" : ""}`}>{item.record.photo_data && <img src={item.record.photo_data} alt={item.record.title ? `Photo for ${item.record.title}` : "Diary entry photo"} />}<div className="calendar-timeline-content"><div className="calendar-timeline-meta"><span>Diary</span><time><Clock3 size={14} />{timeLabel(item.at)}</time>{item.record.mood && <span className="calendar-timeline-mood-label">{item.record.mood}</span>}</div><h2>{item.record.title || "Untitled entry"}</h2><p>{item.record.content || "No written note for this entry."}</p>{item.record.tags.length > 0 && <div className="calendar-day-tags">{item.record.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>}</div></div>}
      {item.kind === "mood" && <div className="calendar-timeline-card mood"><span className="calendar-timeline-emoji">{moodEmoji[item.record.score] ?? "🙂"}</span><div className="calendar-timeline-content"><div className="calendar-timeline-meta"><span>Mood check-in</span><time><Clock3 size={14} />{timeLabel(item.at)}</time></div><h2>{item.record.mood || `Mood ${item.record.score} of 5`}</h2>{item.record.note && <p>{item.record.note}</p>}</div></div>}
      {item.kind === "event" && <div className={`calendar-timeline-card ${item.record.kind}`}><span className={`calendar-timeline-event-icon ${item.record.done ? "is-done" : ""}`}><CheckCircle2 /></span><div className="calendar-timeline-content"><div className="calendar-timeline-meta"><span>{item.record.kind === "event" ? "Event" : "Task"}{item.record.done ? " · Completed" : ""}</span><time><Clock3 size={14} />{item.record.due_at ? timeLabel(item.at) : "Any time"}</time></div><h2 className={item.record.done ? "is-done" : ""}>{item.record.title}</h2>{item.record.description && <p>{item.record.description}</p>}</div></div>}
    </article>)}</div>}
  </div>;
}
