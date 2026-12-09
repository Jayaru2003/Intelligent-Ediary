import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight, CalendarDays, CheckSquare2,
  ChevronLeft, ChevronRight, Clock3, Plus, Sparkles, X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { createTask } from "../api/tasks";
import { getErrorMessage } from "../api/client";
import { Button, ErrorState, LoadingState, Panel } from "../components/Primitives";
import { useTasks, recordKeys } from "../hooks/useRecords";
import type { DiaryTask, TaskCreate } from "../types";
import { localDateKey } from "../utils/dates";

type Bucket = { tasks: NonNullable<ReturnType<typeof useTasks>["data"]> };
type ViewMode = "Month" | "Week" | "Day";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function startOfWeek(date: Date) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - result.getDay());
  return result;
}
function dateLabel(date: Date, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return date.toLocaleDateString(undefined, options);
}

export function CalendarPage() {
  const navigate = useNavigate();
  const tasksQuery = useTasks();
  const queryClient = useQueryClient();
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedKey, setSelectedKey] = useState(() => localDateKey(new Date()));
  const [hasSelectedDay, setHasSelectedDay] = useState(false);
  const [view, setView] = useState<ViewMode>("Month");
  const [eventOpen, setEventOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventTime, setEventTime] = useState("09:00");
  const [eventError, setEventError] = useState("");
  const addTask = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recordKeys.tasks });
      void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
      setEventOpen(false); setEventTitle(""); setEventError(""); setHasSelectedDay(true);
    },
    onError: (error) => setEventError(getErrorMessage(error)),
  });

  const byDay = useMemo(() => {
    const map = new Map<string, Bucket>();
    const ensure = (key: string) => {
      let bucket = map.get(key);
      if (!bucket) { bucket = { tasks: [] }; map.set(key, bucket); }
      return bucket;
    };
    for (const task of tasksQuery.data ?? []) ensure(localDateKey(task.due_at ?? task.created_at)).tasks.push(task);
    return map;
  }, [tasksQuery.data]);

  if (tasksQuery.isPending) return <LoadingState label="Loading your calendar…" />;
  if (tasksQuery.error) return <ErrorState message={getErrorMessage(tasksQuery.error)} onRetry={() => void tasksQuery.refetch()} />;

  const selectedDate = (() => { const [y, m, d] = selectedKey.split("-").map(Number); return new Date(y, m - 1, d); })();
  const selected = byDay.get(selectedKey) ?? { tasks: [] };
  const monthStart = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
  const gridStart = startOfWeek(monthStart);
  const dates = Array.from({ length: 42 }, (_, i) => { const day = new Date(gridStart); day.setDate(day.getDate() + i); return day; });
  const weekStart = startOfWeek(selectedDate);
  const weekDates = Array.from({ length: 7 }, (_, i) => { const day = new Date(weekStart); day.setDate(day.getDate() + i); return day; });
  const todayKey = localDateKey(new Date());
  const monthTasks = [...(tasksQuery.data ?? [])].filter((task) => !task.done).sort((a, b) => Date.parse(a.due_at ?? a.created_at) - Date.parse(b.due_at ?? b.created_at));
  const upcoming = monthTasks.filter((task) => localDateKey(task.due_at ?? task.created_at) >= todayKey).slice(0, 4);
  const monthRecords = (tasksQuery.data ?? []).filter((task) => task.due_at?.slice(0, 7) === `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, "0")}`);
  const monthEventCount = monthRecords.filter((task) => task.kind === "event").length;
  const monthTaskCount = monthRecords.filter((task) => task.kind === "task").length;
  const doneEventCount = monthRecords.filter((task) => task.kind === "event" && task.done).length;
  const doneTaskCount = monthRecords.filter((task) => task.kind === "task" && task.done).length;
  const eventProgress = monthEventCount ? Math.round(doneEventCount * 100 / monthEventCount) : 0;
  const shift = (direction: number) => {
    const next = new Date(viewDate);
    if (view === "Month") next.setMonth(next.getMonth() + direction);
    else if (view === "Week") next.setDate(next.getDate() + 7 * direction);
    else next.setDate(next.getDate() + direction);
    setViewDate(next); setSelectedKey(localDateKey(next)); setHasSelectedDay(false);
  };
  const selectView = (next: ViewMode) => { setView(next); if (next === "Day") setViewDate(selectedDate); };

  function submitEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!eventTitle.trim()) { setEventError("Add a name for this event."); return; }
    const date = `${selectedKey}T${eventTime}:00`;
    const payload: TaskCreate = { id: crypto.randomUUID(), title: eventTitle.trim(), kind: "event", description: null, done: false, due_at: new Date(date).toISOString() };
    void addTask.mutateAsync(payload);
  }

  const renderCell = (date: Date) => {
    const key = localDateKey(date); const bucket = byDay.get(key) ?? { tasks: [] };
    const isSelected = key === selectedKey; const isToday = key === todayKey;
    return <button key={key} type="button" aria-label={`${dateLabel(date, { weekday: "long", month: "long", day: "numeric" })}. Double-click to open day details.`} title="Double-click to open day details" aria-pressed={hasSelectedDay && isSelected} onClick={() => { setSelectedKey(key); setViewDate(date); setHasSelectedDay(true); }} onDoubleClick={() => navigate(`/calendar/day/${key}`)} className={`calendar-grid-day ${hasSelectedDay && isSelected ? "is-selected" : ""} ${isToday ? "is-today" : ""} ${view === "Month" && date.getMonth() !== viewDate.getMonth() ? "is-outside" : ""}`}>
      <span className="calendar-grid-number">{view !== "Month" ? <><small>{dateLabel(date, { weekday: "short" })}</small> </> : null}{date.getDate()}</span>
      <div className="calendar-chip-list">
        {bucket.tasks.slice(0, 2).map((task) => <span key={task.id} className={`calendar-event-chip ${task.done ? "done-chip" : task.kind === "event" ? "scheduled-event-chip" : "task-chip"}`}><i />{task.title}</span>)}
        {bucket.tasks.length > 2 && <small className="calendar-more">+{bucket.tasks.length - 2} more</small>}
      </div>
    </button>;
  };

  return <div className="calendar-page">
    <header className="calendar-hero">
      <div className="calendar-hero-art" aria-hidden="true"><CalendarDays size={54} /><span>✦</span></div>
      <div className="calendar-hero-copy"><p>MAKE SPACE FOR WHAT MATTERS</p><h1>Your Calendar</h1><span>Plan your days, track your events and stay organized.</span></div>
      <div className="calendar-hero-quote">“A well-planned day<br />leads to a happier you.” <span>💜</span></div>
    </header>

    <div className="calendar-layout">
      <main className="calendar-main-column">
        <Panel className="calendar-board">
          <div className="calendar-toolbar">
            <div className="calendar-month-controls"><button className="calendar-icon-button" aria-label="Previous period" onClick={() => shift(-1)}><ChevronLeft /></button><button className="calendar-icon-button" aria-label="Next period" onClick={() => shift(1)}><ChevronRight /></button><h2><CalendarDays />{view === "Day" ? dateLabel(selectedDate, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : view === "Week" ? `${dateLabel(weekDates[0])} – ${dateLabel(weekDates[6], { month: "long", day: "numeric", year: "numeric" })}` : viewDate.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h2></div>
            <div className="calendar-toolbar-actions"><div className="calendar-view-switch" aria-label="Calendar view">{(["Month", "Week", "Day"] as const).map((mode) => <button key={mode} aria-pressed={view === mode} onClick={() => selectView(mode)}>{mode}</button>)}</div><button className="calendar-add-button" onClick={() => { setEventError(""); setEventOpen(true); }}><Plus size={17} /> Add Event</button></div>
          </div>
          {view !== "Day" && <div className="calendar-weekday-row">{WEEKDAYS.map((day) => <span key={day}>{day}</span>)}</div>}
          <div className={`calendar-grid ${view === "Month" ? "month-grid" : "week-grid"}`}>{(view === "Month" ? dates : weekDates).map((date) => renderCell(date))}</div>
          <div className="calendar-board-footer"><span><i className="legend-dot task-dot" /> Events</span><button onClick={() => { const now = new Date(); setViewDate(now); setSelectedKey(localDateKey(now)); setHasSelectedDay(false); }}>Go to today <ArrowRight size={14} /></button></div>
        </Panel>

        <div className="calendar-stat-strip">
          <div><span className="calendar-stat-icon purple"><CalendarDays /></span><strong>{monthEventCount}</strong><small>Events this month</small></div>
          <div><span className="calendar-stat-icon mint"><CheckSquare2 /></span><strong>{monthTaskCount}</strong><small>Tasks this month</small></div>
          <div><span className="calendar-stat-icon gold"><Sparkles /></span><strong>{upcoming.length}</strong><small>Coming up</small></div>
          <div><span className="calendar-stat-icon lilac"><Clock3 /></span><strong>{monthRecords.filter((task) => task.done).length}</strong><small>Completed items</small></div>
        </div>
      </main>

      <aside className="calendar-aside">
        <Panel className="calendar-side-card upcoming-card"><div className="calendar-side-heading"><h2><span>✦</span> Upcoming Events</h2><Link to="/tasks">View all <ArrowRight size={13} /></Link></div>
          {upcoming.length ? <ul className="upcoming-list">{upcoming.map((task: DiaryTask) => { const date = new Date(task.due_at ?? task.created_at); return <li key={task.id}><div className="upcoming-date"><strong>{dateLabel(date, { day: "2-digit" })}</strong><span>{dateLabel(date, { month: "short" })}</span></div><div className="upcoming-info"><small className={`calendar-kind-label ${task.kind}`}>{task.kind === "event" ? "Event" : "Task"}</small><strong>{task.title}</strong><span><Clock3 size={13} />{task.due_at ? dateLabel(date, { hour: "numeric", minute: "2-digit" }) : "No time set"}</span></div></li>; })}</ul> : <div className="calendar-side-empty">Your next plans will show up here.</div>}
        </Panel>

        <Panel className="calendar-side-card mood-summary"><div className="calendar-side-heading"><h2><span>✨</span> Events &amp; Tasks</h2><small>This month</small></div><div className="mood-summary-content"><div className="mood-ring" style={{ "--mood-progress": `${eventProgress}%` } as React.CSSProperties}><strong>{eventProgress}%</strong><span>Events done</span></div><div className="mood-legend"><span><i className="happy" />Events <b>{monthEventCount}</b></span><span><i className="calm" />Tasks <b>{monthTaskCount}</b></span><span><i className="happy" />Tasks done <b>{doneTaskCount}</b></span><Link to="/tasks">See tasks &amp; events <ArrowRight size={13} /></Link></div></div></Panel>

        <Panel className="calendar-selected-card"><div className="calendar-side-heading"><h2><CalendarDays /> {hasSelectedDay ? dateLabel(selectedDate, { month: "long", day: "numeric" }) : "Day details"}</h2>{hasSelectedDay && <button className="calendar-text-button" onClick={() => { setEventError(""); setEventOpen(true); }}><Plus size={14} /> Add</button>}</div>
          <div className="selected-activity-list">
            {!hasSelectedDay && <p className="calendar-side-empty">Click a day on the calendar to see its events.</p>}
            {hasSelectedDay && selected.tasks.map((task) => <Link key={task.id} to="/tasks" className="selected-activity"><span className="activity-marker task" /><span><strong>{task.title}</strong><small><Clock3 size={13} />{task.due_at ? dateLabel(new Date(task.due_at), { hour: "numeric", minute: "2-digit" }) : "Task"}</small></span></Link>)}
            {hasSelectedDay && !selected.tasks.length && <p className="calendar-side-empty">No events for this day. Add one to your calendar.</p>}
          </div>
        </Panel>
        <div className="calendar-encouragement"><div className="encouragement-sparkle">✦</div><div><strong>One day at a time</strong><p>A little planning can make space for a brighter day. 💜</p></div></div>
      </aside>
    </div>

    {eventOpen && <div className="calendar-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEventOpen(false); }}><section className="calendar-event-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-event-title"><div className="calendar-modal-heading"><div><span>YOUR PLANS</span><h2 id="calendar-event-title">Add an event</h2></div><button aria-label="Close" onClick={() => setEventOpen(false)}><X /></button></div><form onSubmit={submitEvent}><label>Event name<input autoFocus value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} placeholder="e.g. Team meeting" /></label><label>Date<input type="date" value={selectedKey} onChange={(event) => { if (event.target.value) { setSelectedKey(event.target.value); setHasSelectedDay(true); const [year, month, day] = event.target.value.split("-").map(Number); setViewDate(new Date(year, month - 1, day)); } }} /></label><label>Time<input type="time" value={eventTime} onChange={(event) => setEventTime(event.target.value)} /></label><p className="calendar-modal-note">Events are saved to your task list and appear on your calendar.</p>{eventError && <p className="calendar-event-error" role="alert">{eventError}</p>}<div className="calendar-modal-actions"><Button type="button" variant="quiet" onClick={() => setEventOpen(false)}>Cancel</Button><Button type="submit" disabled={addTask.isPending}><Plus size={16} />{addTask.isPending ? "Saving…" : "Add to calendar"}</Button></div></form></section></div>}
  </div>;
}
